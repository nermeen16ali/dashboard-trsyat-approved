document.addEventListener('DOMContentLoaded', function () {
    // Common Chart Options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
            }
        }
    };

    // 1. Performance Overview Chart (columns: whole numbers for each month)
    const performanceCanvas = document.getElementById('customerPerformanceChart');
    if (performanceCanvas) new Chart(performanceCanvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: ['July 2026', 'August 2026', 'September 2026', 'October 2026', 'November 2026', 'December 2026'],
            datasets: [
                { label: 'Proposal requests', data: [0, 0, 0, 0, 0, 1], borderColor: '#397D86', backgroundColor: '#397D86', borderRadius: 4, maxBarThickness: 20 },
                { label: 'Consultation requests', data: [0, 0, 0, 0, 0, 0], borderColor: '#F59E0B', backgroundColor: '#F59E0B', borderRadius: 4, maxBarThickness: 20 }
            ]
        },
        options: {
            ...commonOptions,
            layout: { padding: { left: 8, right: window.innerWidth < 768 ? 40 : 24, top: 8 } },
            scales: {
                y: {
                    position: 'left',
                    beginAtZero: true,
                    suggestedMax: 4,
                    grid: {
                        borderDash: [5, 5],
                        drawBorder: false
                    },
                    ticks: {
                        stepSize: 1, precision: 0
                    }
                },
                x: {
                    reverse: false,
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    align: 'center',
                    rtl: false,
                    labels: {
                        usePointStyle: true,
                        boxWidth: 20,
                        padding: 20,
                        font: {
                            family: 'Expo Arabic',
                            size: 10
                        },
                        generateLabels: (chart) =>
                            chart.data.datasets.map((dataset, i) => ({
                                text: dataset.label,
                                fillStyle: dataset.borderColor,
                                strokeStyle: dataset.borderColor,
                                hidden: !chart.isDatasetVisible(i),
                                index: i,
                                pointStyle: 'rectRounded',
                                padding: 16   // 👈 SPACE between bullet and text
                            }))
                    }
                }

            }
        }
    });

    // --- Dynamic Chart Rendering Logic ---

    // Animation Config (Standard)
    const animationConfig = {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: {
            enabled: true,
            delay: 150
        },
        dynamicAnimation: {
            enabled: true,
            speed: 350
        }
    };

    // Donut cards (tenders, proposals, request types).
    // Numbers, labels and colours come from the legend list under each chart.
    function getDonutOptions(items, total) {
        const font = 'Expo Arabic, Inter, sans-serif';
        return {
            series: items.map(item => item.value),
            labels: items.map(item => item.label),
            colors: items.map(item => item.color),
            chart: {
                type: 'donut',
                height: 220,
                fontFamily: font,
                animations: animationConfig,
                toolbar: { show: false }
            },
            dataLabels: { enabled: true,
                formatter: (share) => `${Number(share.toFixed(1))}%`, // 100% and 66.7%
                style: { fontSize: '10px', fontFamily: 'Inter, sans-serif', fontWeight: 500 },
                dropShadow: { enabled: false }
            },
            plotOptions: {
                pie: {
                    donut: {
                        size: '60%',
                        labels: {
                            show: true,
                            name: { fontFamily: font },
                            value: { fontFamily: 'Inter, sans-serif' },
                            total: {
                                show: true,
                                label: total,
                                fontSize: '12px',
                                fontFamily: font,
                                color: '#6F6F6F'
                            }
                        }
                    }
                }
            },
            legend: { show: false },
            stroke: { show: true, width: 2, colors: ['#fff'] }
        };
    }

    const chartObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            chartObserver.unobserve(entry.target);
            const items = Array.from(document.querySelectorAll(`[data-chart="${entry.target.id}"] li`)).map(li => ({
                label: li.querySelector('span').textContent.trim(),
                value: Number(li.querySelector('strong').textContent) || 0,
                color: li.dataset.color
            }));
            new ApexCharts(entry.target, getDonutOptions(items, document.querySelector(`[data-chart="${entry.target.id}"]`).dataset.total)).render();
        });
    }, { threshold: 0.6 });

    document.querySelectorAll('.cd-donut').forEach(el => chartObserver.observe(el));

    // --- Progress Bar Animation Logic ---
    const progressObserverOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2
    };

    const progressObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const value = bar.getAttribute('aria-valuenow');
                bar.style.width = value + '%';
                // Stop observing after the first animation
                progressObserver.unobserve(entry.target);
            }
        });
    }, progressObserverOptions);

    document.querySelectorAll('.progress-bar').forEach(bar => {
        progressObserver.observe(bar);
    });

});
