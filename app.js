// 회식 기록 통계 웹앱 - JavaScript
class DinnerTracker {
    constructor() {
        this.records = JSON.parse(localStorage.getItem('dinnerRecords') || '[]');
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        this.selectedDate = null;
        this.chart = null;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupFormValidation();
        this.loadInitialData();
        this.updateUI();
        this.renderCalendar();
        this.updateStats();
        this.updateArgumentData();
    }
    
    setupEventListeners() {
        // 탭 전환
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = e.target.dataset.tab;
                this.switchTab(tabId);
            });
        });
        
        // 기록 폼
        document.getElementById('record-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addRecord();
        });
        
        // 시간 입력 시 회식 시간 계산
        document.getElementById('start-time').addEventListener('change', () => this.calculateDuration());
        document.getElementById('end-time').addEventListener('change', () => this.calculateDuration());
        
        // 달력 네비게이션
        document.getElementById('prev-month').addEventListener('click', () => this.prevMonth());
        document.getElementById('next-month').addEventListener('click', () => this.nextMonth());
        
        // 데이터 새로고침
        document.getElementById('refresh-data').addEventListener('click', () => {
            this.updateStats();
            this.updateArgumentData();
            this.showNotification('데이터가 새로고침되었습니다');
        });
        
        // 오늘 날짜로 설정
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
        document.getElementById('date').min = '2020-01-01';
        document.getElementById('date').max = '2030-12-31';
        
        // 현재 시간으로 설정
        const now = new Date();
        const startTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const endTime = `${(now.getHours() + 2).toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        document.getElementById('start-time').value = startTime;
        document.getElementById('end-time').value = endTime;
        
        this.calculateDuration();
    }
    
    setupFormValidation() {
        // 종료 시간이 시작 시간보다 이후인지 확인
        document.getElementById('end-time').addEventListener('change', function() {
            const startTime = document.getElementById('start-time').value;
            const endTime = this.value;
            
            if (startTime && endTime && startTime >= endTime) {
                alert('종료 시간은 시작 시간보다 이후여야 합니다');
                this.value = '';
                this.focus();
            }
        });
    }
    
    switchTab(tabId) {
        // 탭 버튼 활성화
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        
        // 탭 콘텐츠 표시
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabId}-tab`).classList.add('active');
        
        // 통계 탭으로 이동 시 차트 업데이트
        if (tabId === 'stats') {
            this.updateChart();
        }
        
        // 달력 탭으로 이동 시 달력 업데이트
        if (tabId === 'calendar') {
            this.renderCalendar();
        }
    }
    
    calculateDuration() {
        const startTime = document.getElementById('start-time').value;
        const endTime = document.getElementById('end-time').value;
        
        if (!startTime || !endTime) return;
        
        const [startHour, startMinute] = startTime.split(':').map(Number);
        const [endHour, endMinute] = endTime.split(':').map(Number);
        
        let totalMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
        
        if (totalMinutes < 0) {
            totalMinutes = 0;
        }
        
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        
        let durationText = '';
        if (hours > 0 && minutes > 0) {
            durationText = `${hours}시간 ${minutes}분`;
        } else if (hours > 0) {
            durationText = `${hours}시간`;
        } else {
            durationText = `${minutes}분`;
        }
        
        document.getElementById('duration').textContent = durationText;
    }
    
    addRecord() {
        const date = document.getElementById('date').value;
        const partner = document.getElementById('partner').value.trim();
        const location = document.getElementById('location').value.trim();
        const startTime = document.getElementById('start-time').value;
        const endTime = document.getElementById('end-time').value;
        const notes = document.getElementById('notes').value.trim();
        
        if (!date || !partner || !location || !startTime || !endTime) {
            alert('필수 항목을 모두 입력해주세요');
            return;
        }
        
        const record = {
            id: Date.now(),
            date: date,
            partner: partner,
            location: location,
            startTime: startTime,
            endTime: endTime,
            notes: notes,
            createdAt: new Date().toISOString()
        };
        
        this.records.unshift(record);
        this.saveRecords();
        this.updateUI();
        this.updateStats();
        this.updateArgumentData();
        this.renderCalendar();
        
        // 폼 초기화
        document.getElementById('record-form').reset();
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
        
        const now = new Date();
        const newStartTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const newEndTime = `${(now.getHours() + 2).toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        document.getElementById('start-time').value = newStartTime;
        document.getElementById('end-time').value = newEndTime;
        
        this.calculateDuration();
        
        this.showNotification('회식 기록이 저장되었습니다');
    }
    
    deleteRecord(id) {
        if (confirm('정말 삭제하시겠습니까?')) {
            this.records = this.records.filter(record => record.id !== id);
            this.saveRecords();
            this.updateUI();
            this.updateStats();
            this.updateArgumentData();
            this.renderCalendar();
            this.showNotification('기록이 삭제되었습니다');
        }
    }
    
    saveRecords() {
        localStorage.setItem('dinnerRecords', JSON.stringify(this.records));
    }
    
    loadInitialData() {
        // 샘플 데이터 (기록이 없을 경우)
        if (this.records.length === 0) {
            const sampleRecords = [
                {
                    id: 1,
                    date: '2026-04-15',
                    partner: '김과장',
                    location: '회사 근처 술집',
                    startTime: '19:00',
                    endTime: '21:30',
                    notes: '프로젝트 회의 겸 회식',
                    createdAt: '2026-04-15T20:00:00Z'
                },
                {
                    id: 2,
                    date: '2026-04-10',
                    partner: '박대리',
                    location: '고급 일식집',
                    startTime: '18:30',
                    endTime: '20:00',
                    notes: '',
                    createdAt: '2026-04-10T19:00:00Z'
                },
                {
                    id: 3,
                    date: '2026-04-05',
                    partner: '이사원',
                    location: '맥주집',
                    startTime: '20:00',
                    endTime: '22:00',
                    notes: '신입사원 환영회',
                    createdAt: '2026-04-05T21:00:00Z'
                }
            ];
            
            this.records = sampleRecords;
            this.saveRecords();
        }
    }
    
    updateUI() {
        this.renderRecordsList();
    }
    
    renderRecordsList() {
        const recordsList = document.getElementById('records-list');
        
        if (this.records.length === 0) {
            recordsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-utensils fa-3x"></i>
                    <p>아직 기록된 회식이 없습니다</p>
                    <p>위 폼을 사용하여 첫 번째 기록을 추가하세요</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        this.records.forEach(record => {
            const date = new Date(record.date);
            const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
            
            const [startHour, startMinute] = record.startTime.split(':').map(Number);
            const [endHour, endMinute] = record.endTime.split(':').map(Number);
            const durationMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
            const hours = Math.floor(durationMinutes / 60);
            const minutes = durationMinutes % 60;
            
            let durationText = '';
            if (hours > 0 && minutes > 0) {
                durationText = `${hours}시간 ${minutes}분`;
            } else if (hours > 0) {
                durationText = `${hours}시간`;
            } else {
                durationText = `${minutes}분`;
            }
            
            html += `
                <div class="record-item" data-id="${record.id}">
                    <div class="record-header">
                        <div class="record-partner">
                            <i class="fas fa-user"></i> ${record.partner}
                        </div>
                        <div class="record-date">${dateStr}</div>
                    </div>
                    
                    <div class="record-time">
                        <i class="fas fa-clock"></i> ${record.startTime} ~ ${record.endTime}
                        <span class="record-duration">${durationText}</span>
                    </div>
                    
                    <div class="record-location">
                        <i class="fas fa-map-marker-alt"></i> ${record.location}
                    </div>
                    
                    ${record.notes ? `
                        <div class="record-notes">
                            <i class="fas fa-sticky-note"></i> ${record.notes}
                        </div>
                    ` : ''}
                    
                    <button class="delete-btn" onclick="dinnerTracker.deleteRecord(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        
        recordsList.innerHTML = html;
    }
    
    updateStats() {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        // 이번 달 기록 필터링
        const monthRecords = this.records.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === currentMonth && 
                   recordDate.getFullYear() === currentYear;
        });
        
        // 올해 기록 필터링
        const yearRecords = this.records.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getFullYear() === currentYear;
        });
        
        // 이번 달 통계 계산
        let monthTotalMinutes = 0;
        monthRecords.forEach(record => {
            const [startHour, startMinute] = record.startTime.split(':').map(Number);
            const [endHour, endMinute] = record.endTime.split(':').map(Number);
            monthTotalMinutes += (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
        });
        
        const monthHours = (monthTotalMinutes / 60).toFixed(1);
        const monthAvg = monthRecords.length > 0 ? (monthTotalMinutes / monthRecords.length).toFixed(1) : 0;
        
        // 올해 통계 계산
        let yearTotalMinutes = 0;
        yearRecords.forEach(record => {
            const [startHour, startMinute] = record.startTime.split(':').map(Number);
            const [endHour, endMinute] = record.endTime.split(':').map(Number);
            yearTotalMinutes += (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
        });
        
        const yearHours = (yearTotalMinutes / 60).toFixed(1);
        
        // 최다 회식 파트너 찾기
        const partnerCount = {};
        const partnerMinutes = {};
        
        this.records.forEach(record => {
            const [startHour, startMinute] = record.startTime.split(':').map(Number);
            const [endHour, endMinute] = record.endTime.split(':').map(Number);
            const duration = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
            
            partnerCount[record.partner] = (partnerCount[record.partner] || 0) + 1;
            partnerMinutes[record.partner] = (partnerMinutes[record.partner] || 0) + duration;
        });
        
        let topPartner = '없음';
        let topCount = 0;
        let topHours = 0;
        
        Object.entries(partnerCount).forEach(([partner, count]) => {
            if (count > topCount) {
                topPartner = partner;
                topCount = count;
                topHours = (partnerMinutes[partner] / 60).toFixed(1);
            }
        });
        
        // 통계 업데이트
        document.getElementById('month-count').textContent = `${monthRecords.length}회`;
        document.getElementById('month-hours').textContent = `${monthHours}시간`;
        document.getElementById('month-avg').textContent = `${monthAvg}분`;
        
        document.getElementById('year-count').textContent = `${yearRecords.length}회`;
        document.getElementById('year-hours').textContent = `${yearHours}시간`;
        
        document.getElementById('top-partner').textContent = topPartner;
        document.getElementById('top-count').textContent = `${topCount}회`;
        document.getElementById('top-hours').textContent = `${topHours}시간`;
        
        // 파트너별 통계 업데이트
        this.updatePartnerStats(monthRecords);
        
        // 차트 업데이트
        this.updateChart();
    }
    
    updatePartnerStats(monthRecords) {
        const partnerStats = document.getElementById('partner-stats');
        const partnerStatsCard = document.getElementById('partner-stats-card');
        
        if (monthRecords.length === 0) {
            partnerStatsCard.style.display = 'none';
            return;
        }
        
        const partnerData = {};
        monthRecords.forEach(record => {
            const [startHour, startMinute] = record.startTime.split(':').map(Number);
            const [endHour, endMinute] = record.endTime.split(':').map(Number);
            const duration = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
            
            if (!partnerData[record.partner]) {
                partnerData[record.partner] = { count: 0, totalMinutes: 0 };
            }
            
            partnerData[record.partner].count++;
            partnerData[record.partner].totalMinutes += duration;
        });
        
        let html = '';
        Object.entries(partnerData).forEach(([partner, data]) => {
            const avgMinutes = data.totalMinutes / data.count;
            const avgHours = (avgMinutes / 60).toFixed(1);
            
            html += `
                <div class="stat-item">
                    <span>${partner}</span>
                    <div>
                        <span class="stat-value">${data.count}회</span>
                        <span style="color: #666; margin-left: 10px;">평균 ${avgHours}시간</span>
                    </div>
                </div>
            `;
        });
        
        partnerStats.innerHTML = html;
        partnerStatsCard.style.display = 'block';
    }
    
    updateChart() {
        const ctx = document.getElementById('monthly-chart').getContext('2d');
        
        // 최근 6개월 데이터 준비
        const now = new Date();
        const monthlyData = [];
        const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
        
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const month = date.getMonth();
            const year = date.getFullYear();
            
            const count = this.records.filter(record => {
                const recordDate = new Date(record.date);
                return recordDate.getMonth() === month && 
                       recordDate.getFullYear() === year;
            }).length;
            
            monthlyData.push({
                month: monthNames[month],
                count: count
            });
        }
        
        // 기존 차트 제거
        if (this.chart) {
            this.chart.destroy();
        }
        
        // 새 차트 생성
        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: monthlyData.map(d => d.month),
                datasets: [{
                    label: '회식 횟수',
                    data: monthlyData.map(d => d.count