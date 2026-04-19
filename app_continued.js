),
                    backgroundColor: 'rgba(102, 126, 234, 0.7)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 2,
                    borderRadius: 10,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            font: {
                                size: 16,
                                family: "'Noto Sans KR', sans-serif"
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleFont: {
                            size: 14,
                            family: "'Noto Sans KR', sans-serif"
                        },
                        bodyFont: {
                            size: 14,
                            family: "'Noto Sans KR', sans-serif"
                        },
                        padding: 12,
                        cornerRadius: 8
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 14,
                                family: "'Noto Sans KR', sans-serif"
                            }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            font: {
                                size: 14,
                                family: "'Noto Sans KR', sans-serif"
                            },
                            precision: 0
                        }
                    }
                }
            }
        });
    }
    
    renderCalendar() {
        const calendarDays = document.getElementById('calendar-days');
        const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
        
        // 현재 월 표시
        document.getElementById('current-month').textContent = 
            `${this.currentYear}년 ${monthNames[this.currentMonth]}`;
        
        // 첫 날과 마지막 날 계산
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();
        
        // 오늘 날짜
        const today = new Date();
        const isToday = (day) => {
            return day === today.getDate() && 
                   this.currentMonth === today.getMonth() && 
                   this.currentYear === today.getFullYear();
        };
        
        // 날짜별 기록 수 계산
        const dayRecords = {};
        this.records.forEach(record => {
            const recordDate = new Date(record.date);
            if (recordDate.getMonth() === this.currentMonth && 
                recordDate.getFullYear() === this.currentYear) {
                const day = recordDate.getDate();
                dayRecords[day] = (dayRecords[day] || 0) + 1;
            }
        });
        
        // 달력 HTML 생성
        let html = '';
        
        // 빈 칸 추가 (첫 날 전까지)
        for (let i = 0; i < startingDay; i++) {
            html += `<div class="calendar-day empty"></div>`;
        }
        
        // 날짜 칸 추가
        for (let day = 1; day <= daysInMonth; day++) {
            const hasRecord = dayRecords[day] > 0;
            const isSelected = this.selectedDate && 
                               this.selectedDate.getDate() === day && 
                               this.selectedDate.getMonth() === this.currentMonth && 
                               this.selectedDate.getFullYear() === this.currentYear;
            
            let className = 'calendar-day';
            if (isToday(day)) className += ' today';
            if (hasRecord) className += ' has-record';
            if (isSelected) className += ' selected';
            
            html += `
                <div class="${className}" data-day="${day}">
                    <div class="day-number">${day}</div>
                    ${hasRecord ? `<div class="record-count">${dayRecords[day]}</div>` : ''}
                </div>
            `;
        }
        
        calendarDays.innerHTML = html;
        
        // 날짜 클릭 이벤트 추가
        document.querySelectorAll('.calendar-day:not(.empty)').forEach(dayEl => {
            dayEl.addEventListener('click', () => {
                const day = parseInt(dayEl.dataset.day);
                this.selectDate(day);
            });
        });
    }
    
    selectDate(day) {
        this.selectedDate = new Date(this.currentYear, this.currentMonth, day);
        this.showDayRecords();
        this.renderCalendar(); // 선택된 날짜 강조를 위해 달력 다시 렌더링
    }
    
    showDayRecords() {
        const selectedDateEl = document.getElementById('selected-date');
        const dayRecordsEl = document.getElementById('day-records');
        
        if (!this.selectedDate) {
            selectedDateEl.textContent = '날짜를 선택하세요';
            dayRecordsEl.innerHTML = '';
            return;
        }
        
        const dateStr = `${this.selectedDate.getFullYear()}년 ${this.selectedDate.getMonth() + 1}월 ${this.selectedDate.getDate()}일`;
        selectedDateEl.textContent = dateStr;
        
        // 선택한 날짜의 기록 필터링
        const dayRecords = this.records.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getDate() === this.selectedDate.getDate() && 
                   recordDate.getMonth() === this.selectedDate.getMonth() && 
                   recordDate.getFullYear() === this.selectedDate.getFullYear();
        });
        
        if (dayRecords.length === 0) {
            dayRecordsEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times fa-2x"></i>
                    <p>해당 날짜에 회식 기록이 없습니다</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        dayRecords.forEach(record => {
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
                <div class="record-item">
                    <div class="record-header">
                        <div class="record-partner">
                            <i class="fas fa-user"></i> ${record.partner}
                        </div>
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
                </div>
            `;
        });
        
        dayRecordsEl.innerHTML = html;
    }
    
    prevMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.selectedDate = null;
        this.renderCalendar();
        this.showDayRecords();
    }
    
    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.selectedDate = null;
        this.renderCalendar();
        this.showDayRecords();
    }
    
    updateArgumentData() {
        if (this.records.length === 0) {
            document.getElementById('suggested-response').textContent = 
                '데이터가 부족합니다. 먼저 회식 기록을 추가해주세요.';
            document.getElementById('argument-points').innerHTML = 
                '<li>데이터가 부족합니다. 먼저 회식 기록을 추가해주세요.</li>';
            return;
        }
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        // 이번 달 기록
        const monthRecords = this.records.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === currentMonth && 
                   recordDate.getFullYear() === currentYear;
        });
        
        // 최근 30일 기록
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentRecords = this.records.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate >= thirtyDaysAgo;
        });
        
        // 논리적 대응 생성
        const arguments = this.generateArguments(monthRecords, recentRecords);
        const patterns = this.analyzePatterns();
        
        // UI 업데이트
        document.getElementById('suggested-response').textContent = arguments.suggestedResponse;
        
        let argumentPointsHtml = '';
        arguments.points.forEach(point => {
            argumentPointsHtml += `<li>${point}</li>`;
        });
        document.getElementById('argument-points').innerHTML = argumentPointsHtml;
        
        // 패턴 분석 업데이트
        document.getElementById('most-day').textContent = patterns.mostDay || '데이터 없음';
        document.getElementById('most-time').textContent = patterns.mostTime || '데이터 없음';
        document.getElementById('avg-duration').textContent = patterns.avgDuration || '데이터 없음';
    }
    
    generateArguments(monthRecords, recentRecords) {
        const points = [];
        let suggestedResponse = '';
        
        if (monthRecords.length === 0) {
            points.push('이번 달은 아직 회식 기록이 없습니다.');
            suggestedResponse = '이번 달은 아직 회식 기록이 없습니다.';
        } else {
            // 이번 달 통계
            let monthTotalMinutes = 0;
            monthRecords.forEach(record => {
                const [startHour, startMinute] = record.startTime.split(':').map(Number);
                const [endHour, endMinute] = record.endTime.split(':').map(Number);
                monthTotalMinutes += (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
            });
            
            const monthHours = (monthTotalMinutes / 60).toFixed(1);
            const monthAvg = (monthTotalMinutes / monthRecords.length).toFixed(1);
            
            points.push(`이번 달 회식은 총 ${monthRecords.length}회, 평균 ${monthAvg}분입니다.`);
            
            if (monthRecords.length <= 3) {
                points.push(`한 달에 ${monthRecords.length}회는 적정 수준입니다.`);
            }
            
            // 파트너 분석
            const partnerCount = {};
            monthRecords.forEach(record => {
                partnerCount[record.partner] = (partnerCount[record.partner] || 0) + 1;
            });
            
            const partnerEntries = Object.entries(partnerCount);
            if (partnerEntries.length === 1) {
                const [partner, count] = partnerEntries[0];
                points.push(`${partner}와만 ${count}회 만났습니다.`);
            } else if (partnerEntries.length > 1) {
                points.push(`${partnerEntries.length}명의 다른 사람들과 회식했습니다.`);
            }
            
            // 최근 기록 분석
            if (recentRecords.length === 0) {
                points.push('지난 1주일간 회식 기록이 없습니다.');
            } else if (recentRecords.length === 1) {
                points.push('지난 1주일간 회식은 1번뿐입니다.');
            }
            
            // 회식 간격 분석
            if (recentRecords.length >= 2) {
                const gaps = [];
                for (let i = 0; i < recentRecords.length - 1; i++) {
                    const date1 = new Date(recentRecords[i].date);
                    const date2 = new Date(recentRecords[i + 1].date);
                    const gap = Math.abs((date1 - date2) / (1000 * 60 * 60 * 24));
                    gaps.push(gap);
                }
                
                const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
                if (avgGap >= 7) {
                    points.push(`회식 간격이 평균 ${avgGap.toFixed(1)}일로 적절합니다.`);
                }
            }
            
            // 제안 응답 생성
            suggestedResponse = points.join(' ');
        }
        
        return {
            points: points,
            suggestedResponse: suggestedResponse
        };
    }
    
    analyzePatterns() {
        if (this.records.length === 0) {
            return {};
        }
        
        const dayCount = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }; // 일~토
        const timeSlots = {
            '점심 (11-14)': 0,
            '저녁 (17-20)': 0,
            '늦은 저녁 (20-23)': 0,
            '심야 (23-02)': 0
        };
        let totalMinutes = 0;
        
        this.records.forEach(record => {
            const recordDate = new Date(record.date);
            const dayOfWeek = recordDate.getDay(); // 0=일, 1=월, ..., 6=토
            dayCount[dayOfWeek]++;
            
            const [startHour] = record.startTime.split(':').map(Number);
            if (startHour >= 11 && startHour < 14) {
                timeSlots['점심 (11-14)']++;
            } else if (startHour >= 17 && startHour < 20) {
                timeSlots['저녁 (17-20)']++;
            } else if (startHour >= 20 && startHour < 23) {
                timeSlots['늦은 저녁 (20-23)']++;
            } else if (startHour >= 23 || startHour < 2) {
                timeSlots['심야 (23-02)']++;
            }
            
            const [startHour2, startMinute] = record.startTime.split(':').map(Number);
            const [endHour, endMinute] = record.endTime.split(':').map(Number);
            totalMinutes += (endHour * 60 + endMinute) - (startHour2 * 60 + startMinute);
        });
        
        // 가장 많은 요일
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        let maxDay = 0;
        let maxDayCount = 0;
        for (const [day, count] of Object.entries(dayCount)) {
            if (count > maxDayCount) {
                maxDayCount = count;
                maxDay = parseInt(day);
            }
        }
        const mostDay = `${dayNames[maxDay]}요일 (${((maxDayCount / this.records.length) * 100).toFixed(1)}%)`;
        
        // 가장 많은 시간대
        let mostTime = '';
        let maxTimeCount = 0;
        for (const [slot, count] of Object.entries(timeSlots)) {
            if (count > maxTimeCount) {
                maxTimeCount = count;
                mostTime = slot;
            }
        }
        if (mostTime) {
            mostTime = `${mostTime} (${((maxTimeCount / this.records.length) * 100).toFixed(1)}%)`;
        }
        
        // 평균 회식 시간
        const avgMinutes = totalMinutes / this.records.length;
        const avgHours = (avgMinutes / 60).toFixed(1);
        let durationDesc = '';
        if (avgMinutes < 60) {
            durationDesc = '짧은 회식';
        } else if (avgMinutes < 120) {
            durationDesc = '적정 시간';
        } else if (avgMinutes < 180) {
            durationDesc = '다소 긴 회식';
        } else {
            durationDesc = '매우 긴 회식';
        }
        const avgDuration = `${avgHours}시간 (${durationDesc})`;
        
        return {
            mostDay: mostDay,
            mostTime: mostTime,
            avgDuration: avgDuration
        };
    }
    
    showNotification(message) {
        // 간단한 알림 표시
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 25px;
            border-radius: 12px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            font-weight: 600;
            animation: slideIn 0.3s ease;
        `;
        
        const style = document.createElement('style');
