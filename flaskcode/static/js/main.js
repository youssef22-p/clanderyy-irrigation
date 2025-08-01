// Global variables for charts and gauges
let waterContentChart, airTempChart, soilTempChart, relHumidityChart, absHumidityChart, soilHeatChart;
let predictionPoint = null;
let lastValues = {};
let gauges = {}; // Will store all gauge objects

// Function to format dates for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Function to format the full date for the last updated timestamp
function formatFullDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Initialize charts
function initCharts() {
    // Register the annotation plugin
    Chart.register(ChartAnnotation);

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 1000
        },
        plugins: {
            legend: {
                position: 'top',
            },
            tooltip: {
                mode: 'index',
                intersect: false,
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    maxRotation: 45,
                    minRotation: 45
                }
            },
            y: {
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                }
            }
        },
        elements: {
            point: {
                radius: 0
            }
        }
    };

    // Water Content Chart (with prediction)
    const waterContentCtx = document.getElementById('waterContentChart').getContext('2d');
    waterContentChart = new Chart(waterContentCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Actual',
                    data: [],
                    borderColor: 'rgba(54, 162, 235, 1)',
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderWidth: 2,
                    tension: 0.3
                },
                {
                    label: 'Predicted',
                    data: [],
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    tension: 0.3
                }
            ]
        },
        options: chartOptions
    });

    // Air Temperature Chart
    const airTempCtx = document.getElementById('airTempChart').getContext('2d');
    airTempChart = new Chart(airTempCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Air Temperature (°C)',
                data: [],
                borderColor: 'rgba(255, 159, 64, 1)',
                backgroundColor: 'rgba(255, 159, 64, 0.2)',
                borderWidth: 2,
                tension: 0.3
            }]
        },
        options: chartOptions
    });

    // Soil Temperature Chart
    const soilTempCtx = document.getElementById('soilTempChart').getContext('2d');
    soilTempChart = new Chart(soilTempCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Soil Temperature at 25cm (°C)',
                data: [],
                borderColor: 'rgba(153, 102, 255, 1)',
                backgroundColor: 'rgba(153, 102, 255, 0.2)',
                borderWidth: 2,
                tension: 0.3
            }]
        },
        options: chartOptions
    });

    // Relative Humidity Chart
    const relHumidityCtx = document.getElementById('relHumidityChart').getContext('2d');
    relHumidityChart = new Chart(relHumidityCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Relative Humidity (%)',
                data: [],
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderWidth: 2,
                tension: 0.3
            }]
        },
        options: chartOptions
    });

    // Absolute Humidity Chart
    const absHumidityCtx = document.getElementById('absHumidityChart').getContext('2d');
    absHumidityChart = new Chart(absHumidityCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Absolute Humidity (g/m³)',
                data: [],
                borderColor: 'rgba(255, 99, 132, 1)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
                borderWidth: 2,
                tension: 0.3
            }]
        },
        options: chartOptions
    });

    // Soil Heat Flux Chart
    const soilHeatCtx = document.getElementById('soilHeatChart').getContext('2d');
    soilHeatChart = new Chart(soilHeatCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Soil Heat Flux (W/m²)',
                data: [],
                borderColor: 'rgba(255, 206, 86, 1)',
                backgroundColor: 'rgba(255, 206, 86, 0.2)',
                borderWidth: 2,
                tension: 0.3
            }]
        },
        options: chartOptions
    });
}

// Update charts with new data
function updateCharts(data) {
    // Extract data
    const weatherData = data.weather_data;
    const prediction = data.prediction;

    // Safety check for empty data
    if (!weatherData || weatherData.length === 0) {
        console.warn('No weather data available for chart updates');
        return;
    }

    console.log(`Updating charts with ${weatherData.length} data points`);

    try {
        // Format timestamps for x-axis
        const labels = weatherData.map(item => formatDate(item.timestamp));

        // Safely extract data with error handling
        const waterContentData = weatherData.map(item => {
            const value = item['TDT 07 - Volumetric Water Content at 25cm'];
            return value !== undefined ? value : null;
        });

        const airTempData = weatherData.map(item => {
            const value = item['Air Temperature'];
            return value !== undefined ? value : null;
        });

        const soilTempData = weatherData.map(item => {
            const value = item['TDT 07 - Soil Temperature at 25cm'];
            return value !== undefined ? value : null;
        });

        const relativeHumidityData = weatherData.map(item => {
            const value = item['Relative Humidity'];
            return value !== undefined ? value : null;
        });

        const absoluteHumidityData = weatherData.map(item => {
            const value = item['Absolute Humidity'];
            return value !== undefined ? value : null;
        });

        const soilHeatData = weatherData.map(item => {
            const value = item['Soil Heat Flux 2'];
            return value !== undefined ? value : null;
        });

        // Update the prediction display
        if (prediction && prediction.predicted_value !== undefined) {
            const predictionElement = document.getElementById('predictionValue');
            const currentValue = predictionElement.textContent;
            const newValue = prediction.predicted_value.toFixed(4);

            // Only animate if the value has changed
            if (currentValue !== newValue) {
                predictionElement.textContent = newValue;
                predictionElement.classList.add('value-change');
            }

            document.getElementById('predictionTime').textContent =
                `Predicted at ${formatFullDate(prediction.created_at)} for ${formatFullDate(prediction.prediction_for_time)}`;

            // Set up prediction data point for the chart
            predictionPoint = {
                value: prediction.predicted_value,
                time: new Date(prediction.prediction_for_time)
            };
        } else {
            console.warn('No valid prediction data available');
        }

        // Update last refresh time
        document.getElementById('lastUpdated').textContent = `Last updated: ${formatFullDate(new Date())}`;

        // Create prediction dataset for water content chart
        const predictionData = new Array(waterContentData.length).fill(null);

        // If we have a prediction, add it to the end of the array with a future timestamp
        if (predictionPoint) {
            try {
                // Find the last timestamp and add 30 minutes for prediction point
                const predictionTimestamp = predictionPoint.time;

                // Add the prediction point
                labels.push(formatDate(predictionTimestamp));
                predictionData.push(predictionPoint.value);

                // Add nulls to other datasets to maintain alignment
                waterContentData.push(null); // No actual data for this future point
                airTempData.push(null);
                soilTempData.push(null);
                relativeHumidityData.push(null);
                absoluteHumidityData.push(null);
                soilHeatData.push(null);
            } catch (error) {
                console.error('Error adding prediction point to chart:', error);
            }
        }

        // Update charts with safety checks
        if (waterContentChart) {
            waterContentChart.data.labels = labels;
            waterContentChart.data.datasets[0].data = waterContentData;
            waterContentChart.data.datasets[1].data = predictionData;

            // Add annotation for prediction point if using Chart.js annotation plugin
            if (predictionPoint && waterContentChart.options.plugins) {
                try {
                    waterContentChart.options.plugins.annotation = {
                        annotations: {
                            line1: {
                                type: 'line',
                                yMin: predictionPoint.value,
                                yMax: predictionPoint.value,
                                borderColor: 'rgba(255, 160, 0, 0.5)',
                                borderWidth: 1,
                                borderDash: [6, 6],
                                label: {
                                    content: `Prediction: ${predictionPoint.value.toFixed(4)}`,
                                    enabled: true,
                                    position: 'right'
                                }
                            }
                        }
                    };
                } catch (error) {
                    console.error('Error setting chart annotation:', error);
                }
            }

            waterContentChart.update();
        }

        if (airTempChart) {
            airTempChart.data.labels = labels;
            airTempChart.data.datasets[0].data = airTempData;
            airTempChart.update();
        }

        if (soilTempChart) {
            soilTempChart.data.labels = labels;
            soilTempChart.data.datasets[0].data = soilTempData;
            soilTempChart.update();
        }

        if (relHumidityChart) {
            relHumidityChart.data.labels = labels;
            relHumidityChart.data.datasets[0].data = relativeHumidityData;
            relHumidityChart.update();
        }

        if (absHumidityChart) {
            absHumidityChart.data.labels = labels;
            absHumidityChart.data.datasets[0].data = absoluteHumidityData;
            absHumidityChart.update();
        }

        if (soilHeatChart) {
            soilHeatChart.data.labels = labels;
            soilHeatChart.data.datasets[0].data = soilHeatData;
            soilHeatChart.update();
        }
    } catch (error) {
        console.error('Error updating charts:', error);
    }
}

// Initialize gauges
function initGauges() {
    // Gauge options
    const gaugeOptions = {
        chart: {
            type: 'radialBar',
            height: 200,
            sparkline: {
                enabled: true
            }
        },
        plotOptions: {
            radialBar: {
                startAngle: -135,
                endAngle: 135,
                hollow: {
                    margin: 0,
                    size: '70%',
                },
                track: {
                    background: '#e0e0e0',
                    strokeWidth: '97%',
                    margin: 5,
                },
                dataLabels: {
                    name: {
                        offsetY: -10,
                        color: '#333',
                        fontSize: '13px'
                    },
                    value: {
                        color: '#333',
                        fontSize: '20px',
                        show: false
                    }
                }
            }
        },
        fill: {
            type: 'gradient',
            gradient: {
                shade: 'dark',
                shadeIntensity: 0.15,
                inverseColors: false,
                opacityFrom: 1,
                opacityTo: 1,
                stops: [0, 50, 65, 91]
            },
        },
        stroke: {
            dashArray: 4
        },
        labels: [''],
    };

    // Soil Moisture Gauge
    const soilMoistureGauge = new ApexCharts(document.querySelector("#soilMoistureGauge"), {
        ...gaugeOptions,
        colors: ['#2e7d32'],
        plotOptions: {
            radialBar: {
                ...gaugeOptions.plotOptions.radialBar,
                dataLabels: {
                    ...gaugeOptions.plotOptions.radialBar.dataLabels,
                    name: {
                        ...gaugeOptions.plotOptions.radialBar.dataLabels.name,
                        formatter: function() { return 'Soil Moisture'; }
                    }
                }
            }
        }
    });
    soilMoistureGauge.render();

    // Air Temperature Gauge
    const airTempGauge = new ApexCharts(document.querySelector("#airTempGauge"), {
        ...gaugeOptions,
        colors: ['#ffa000'],
        plotOptions: {
            radialBar: {
                ...gaugeOptions.plotOptions.radialBar,
                dataLabels: {
                    ...gaugeOptions.plotOptions.radialBar.dataLabels,
                    name: {
                        ...gaugeOptions.plotOptions.radialBar.dataLabels.name,
                        formatter: function() { return 'Air Temp'; }
                    }
                }
            }
        }
    });
    airTempGauge.render();

    // Soil Temperature Gauge
    const soilTempGauge = new ApexCharts(document.querySelector("#soilTempGauge"), {
        ...gaugeOptions,
        colors: ['#d32f2f'],
        plotOptions: {
            radialBar: {
                ...gaugeOptions.plotOptions.radialBar,
                dataLabels: {
                    ...gaugeOptions.plotOptions.radialBar.dataLabels,
                    name: {
                        ...gaugeOptions.plotOptions.radialBar.dataLabels.name,
                        formatter: function() { return 'Soil Temp'; }
                    }
                }
            }
        }
    });
    soilTempGauge.render();

    // Relative Humidity Gauge
    const relHumidityGauge = new ApexCharts(document.querySelector("#relHumidityGauge"), {
        ...gaugeOptions,
        colors: ['#1976d2'],
        plotOptions: {
            radialBar: {
                ...gaugeOptions.plotOptions.radialBar,
                dataLabels: {
                    ...gaugeOptions.plotOptions.radialBar.dataLabels,
                    name: {
                        ...gaugeOptions.plotOptions.radialBar.dataLabels.name,
                        formatter: function() { return 'Rel Humidity'; }
                    }
                }
            }
        }
    });
    relHumidityGauge.render();

    // Absolute Humidity Gauge
    const absHumidityGauge = new ApexCharts(document.querySelector("#absHumidityGauge"), {
        ...gaugeOptions,
        colors: ['#7b1fa2'],
        plotOptions: {
            radialBar: {
                ...gaugeOptions.plotOptions.radialBar,
                dataLabels: {
                    ...gaugeOptions.plotOptions.radialBar.dataLabels,
                    name: {
                        ...gaugeOptions.plotOptions.radialBar.dataLabels.name,
                        formatter: function() { return 'Abs Humidity'; }
                    }
                }
            }
        }
    });
    absHumidityGauge.render();

    // Soil Heat Flux Gauge
    const soilHeatGauge = new ApexCharts(document.querySelector("#soilHeatGauge"), {
        ...gaugeOptions,
        colors: ['#ff6d00'],
        plotOptions: {
            radialBar: {
                ...gaugeOptions.plotOptions.radialBar,
                dataLabels: {
                    ...gaugeOptions.plotOptions.radialBar.dataLabels,
                    name: {
                        ...gaugeOptions.plotOptions.radialBar.dataLabels.name,
                        formatter: function() { return 'Heat Flux'; }
                    }
                }
            }
        }
    });
    soilHeatGauge.render();

    return {
        soilMoistureGauge,
        airTempGauge,
        soilTempGauge,
        relHumidityGauge,
        absHumidityGauge,
        soilHeatGauge
    };
}

// Update gauges with new data
function updateGauges(gauges, latestData) {
    try {
        if (!latestData) {
            console.error('No data provided to updateGauges');
            return;
        }

        console.log('Updating gauges with latest data:', latestData);

        // Update soil moisture gauge
        if (gauges.soilMoistureGauge && latestData['TDT 07 - Volumetric Water Content at 25cm'] !== undefined) {
            const soilMoisture = latestData['TDT 07 - Volumetric Water Content at 25cm'];
            gauges.soilMoistureGauge.updateSeries([(soilMoisture / 0.5) * 100]); // Assuming 0.5 is max
            document.getElementById('soilMoistureValue').textContent = soilMoisture.toFixed(4);
        } else {
            console.warn('Missing soil moisture data or gauge');
        }

        // Update air temperature gauge
        if (gauges.airTempGauge && latestData['Air Temperature'] !== undefined) {
            const airTemp = latestData['Air Temperature'];
            gauges.airTempGauge.updateSeries([((airTemp + 10) / 50) * 100]); // Assuming range -10 to 40°C
            document.getElementById('airTempValue').textContent = airTemp.toFixed(1);
        } else {
            console.warn('Missing air temperature data or gauge');
        }

        // Update soil temperature gauge
        if (gauges.soilTempGauge && latestData['TDT 07 - Soil Temperature at 25cm'] !== undefined) {
            const soilTemp = latestData['TDT 07 - Soil Temperature at 25cm'];
            gauges.soilTempGauge.updateSeries([((soilTemp + 10) / 50) * 100]); // Assuming range -10 to 40°C
            document.getElementById('soilTempValue').textContent = soilTemp.toFixed(1);
        } else {
            console.warn('Missing soil temperature data or gauge');
        }

        // Update relative humidity gauge
        if (gauges.relHumidityGauge && latestData['Relative Humidity'] !== undefined) {
            const relHumidity = latestData['Relative Humidity'];
            gauges.relHumidityGauge.updateSeries([relHumidity]);
            document.getElementById('relHumidityValue').textContent = relHumidity.toFixed(1);
        } else {
            console.warn('Missing relative humidity data or gauge');
        }

        // Update absolute humidity gauge
        if (gauges.absHumidityGauge && latestData['Absolute Humidity'] !== undefined) {
            const absHumidity = latestData['Absolute Humidity'];
            gauges.absHumidityGauge.updateSeries([(absHumidity / 30) * 100]); // Assuming max 30 g/m³
            document.getElementById('absHumidityValue').textContent = absHumidity.toFixed(2);
        } else {
            console.warn('Missing absolute humidity data or gauge');
        }

        // Update soil heat flux gauge
        if (gauges.soilHeatGauge && latestData['Soil Heat Flux 2'] !== undefined) {
            const soilHeat = latestData['Soil Heat Flux 2'];
            gauges.soilHeatGauge.updateSeries([((soilHeat + 100) / 200) * 100]); // Assuming range -100 to 100 W/m²
            document.getElementById('soilHeatValue').textContent = soilHeat.toFixed(1);
        } else {
            console.warn('Missing soil heat flux data or gauge');
        }
    } catch (error) {
        console.error('Error updating gauges:', error);
    }
}

// Fetch data from the API
function fetchData(gauges) {
    // Show loading state
    const refreshButton = document.getElementById('refreshButton');
    if (refreshButton) {
        refreshButton.classList.add('refreshing');
        refreshButton.disabled = true;
    }

    // Show loading message in the UI
    const statusElement = document.getElementById('statusMessage');
    if (statusElement) {
        statusElement.textContent = 'Loading data...';
        statusElement.style.display = 'block';
        statusElement.className = 'status-message loading';
    }

    // Fetch weather and prediction data using unified endpoints
    Promise.all([
        fetch('/api/latest-data'),
        fetch('/api/web/analytics') // Use web-specific analytics endpoint
    ])
        .then(responses => {
            // Check if all responses are ok
            responses.forEach(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
            });
            return Promise.all(responses.map(response => response.json()));
        })
        .then(([latestData, analyticsData]) => {
            console.log('✅ Web data loaded:', {
                platform: analyticsData.platform,
                webOptimized: analyticsData.web_optimized,
                chartDataAvailable: !!analyticsData.chart_datasets
            });

            // Use analytics data for enhanced web visualization
            updateWebDashboard(latestData, analyticsData);
        })
        .then(data => {
            console.log('Received weather data:', data);

            // Validate the data structure
            if (!data) {
                throw new Error('No data received from API');
            }

            // Ensure weather_data exists and is an array
            if (!data.weather_data) {
                console.warn('No weather_data in response, creating empty array');
                data.weather_data = [];
            } else if (!Array.isArray(data.weather_data)) {
                console.warn('weather_data is not an array, converting to array');
                try {
                    // If it's an object, try to convert it to an array
                    if (typeof data.weather_data === 'object') {
                        data.weather_data = [data.weather_data];
                    } else {
                        data.weather_data = [];
                    }
                } catch (e) {
                    console.error('Failed to convert weather_data to array:', e);
                    data.weather_data = [];
                }
            }

            // Ensure weather_data is properly sorted by timestamp (oldest to newest)
            if (data.weather_data && data.weather_data.length > 0) {
                try {
                    data.weather_data.sort((a, b) => {
                        return new Date(a.timestamp) - new Date(b.timestamp);
                    });
                    console.log('Sorted weather data by timestamp');
                } catch (e) {
                    console.error('Error sorting weather data:', e);
                    // Continue with unsorted data
                }
            }

            // Update charts
            updateCharts(data);

            // If we have gauges, update them with the latest data
            if (gauges && data.weather_data && data.weather_data.length > 0) {
                const latestData = data.weather_data[data.weather_data.length - 1];
                console.log('Latest data for gauges:', latestData);
                updateGauges(gauges, latestData);
            } else {
                console.warn('No weather data available for gauge updates');
            }

            // Update status message
            if (statusElement) {
                statusElement.textContent = 'Weather data loaded successfully';
            }

            // Fetch all predictions
            return fetch('/api/predictions')
                .catch(error => {
                    console.error('❌ Error fetching predictions - NO FAKE DATA:', error);
                    // Return error response instead of fake data
                    throw error;
                });
        })
        .then(response => {
            if (response.json) {
                // This is our fallback object from the catch block
                return response.json();
            }

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(predictionsData => {
            console.log('Received predictions data:', predictionsData);

            // Validate predictions data
            if (!predictionsData) {
                console.warn('No predictions data received');
                predictionsData = { predictions: [] };
            }

            if (!predictionsData.predictions) {
                console.warn('No predictions array in response');
                predictionsData.predictions = [];
            } else if (!Array.isArray(predictionsData.predictions)) {
                console.warn('predictions is not an array, converting to array');
                try {
                    if (typeof predictionsData.predictions === 'object') {
                        predictionsData.predictions = [predictionsData.predictions];
                    } else {
                        predictionsData.predictions = [];
                    }
                } catch (e) {
                    console.error('Failed to convert predictions to array:', e);
                    predictionsData.predictions = [];
                }
            }

            // Update multiple predictions display
            updateMultiplePredictions(predictionsData.predictions);

            // Update status message
            if (statusElement) {
                statusElement.textContent = 'Predictions loaded successfully';
            }

            // Fetch irrigation recommendation
            return fetch('/api/irrigation')
                .catch(error => {
                    console.error('❌ Error fetching irrigation data - NO FAKE DATA:', error);
                    // Return error instead of fake data
                    throw error;
                });
        })
        .then(response => {
            if (response.json) {
                // This is our fallback object from the catch block
                return response.json();
            }

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(irrigationData => {
            console.log('Received irrigation data:', irrigationData);

            // Validate irrigation data
            if (!irrigationData) {
                console.warn('No irrigation data received');
                irrigationData = {
                    soil_moisture: 0.3,
                    field_capacity: 0.6,
                    root_depth_mm: 250,
                    irrigation_recommended_mm: 75.0
                };
            }

            // Update irrigation recommendation display
            updateIrrigationRecommendation(irrigationData);

            // Update success message
            console.log('All data successfully updated');

            // Update status message
            if (statusElement) {
                statusElement.textContent = 'All data loaded successfully';
                statusElement.className = 'status-message success';

                // Hide the message after 3 seconds
                setTimeout(() => {
                    statusElement.style.display = 'none';
                }, 3000);
            }
        })
        .catch(error => {
            console.error('Error fetching data:', error);

            // Update status message
            if (statusElement) {
                statusElement.textContent = `Error: ${error.message}`;
                statusElement.className = 'status-message error';
            }
        })
        .finally(() => {
            // Remove loading state
            if (refreshButton) {
                refreshButton.classList.remove('refreshing');
                refreshButton.disabled = false;
            }
        });
}

// Update multiple predictions display
function updateMultiplePredictions(predictions) {
    try {
        const container = document.getElementById('multiplePredictions');
        if (!container) {
            console.warn('Prediction container element not found');
            return;
        }

        if (!predictions || predictions.length === 0) {
            console.warn('No prediction data available');
            container.innerHTML = '<div class="prediction-item"><div class="prediction-item-time">No data</div></div>';
            return;
        }

        console.log(`Updating predictions display with ${predictions.length} predictions`);

        // Clear previous predictions
        container.innerHTML = '';

        // Sort predictions by time (minutes)
        const sortedPredictions = [...predictions].sort((a, b) => a.minutes - b.minutes);

        // Add each prediction
        sortedPredictions.forEach(prediction => {
            try {
                if (prediction.predicted_value === undefined || prediction.minutes === undefined) {
                    console.warn('Invalid prediction data:', prediction);
                    return;
                }

                const predItem = document.createElement('div');
                predItem.className = 'prediction-item';

                // Add a trend indicator based on comparison with the first prediction
                if (sortedPredictions.length > 1 && sortedPredictions[0].predicted_value !== undefined) {
                    const firstValue = sortedPredictions[0].predicted_value;
                    const currentValue = prediction.predicted_value;
                    const difference = currentValue - firstValue;

                    // Add trend class
                    if (difference > 0.005) {
                        predItem.classList.add('trend-up');
                    } else if (difference < -0.005) {
                        predItem.classList.add('trend-down');
                    } else {
                        predItem.classList.add('trend-stable');
                    }
                }

                // Time element
                const timeElem = document.createElement('div');
                timeElem.className = 'prediction-item-time';
                timeElem.textContent = `+${prediction.minutes} min`;

                // Value element
                const valueElem = document.createElement('div');
                valueElem.className = 'prediction-item-value';
                valueElem.textContent = prediction.predicted_value.toFixed(4);

                // Trend indicator
                const trendElem = document.createElement('div');
                trendElem.className = 'prediction-item-trend';
                if (predItem.classList.contains('trend-up')) {
                    trendElem.innerHTML = '<i class="fas fa-arrow-up"></i>';
                    trendElem.title = 'Increasing trend';
                } else if (predItem.classList.contains('trend-down')) {
                    trendElem.innerHTML = '<i class="fas fa-arrow-down"></i>';
                    trendElem.title = 'Decreasing trend';
                } else {
                    trendElem.innerHTML = '<i class="fas fa-arrows-alt-h"></i>';
                    trendElem.title = 'Stable trend';
                }

                // Add elements to the prediction item
                predItem.appendChild(timeElem);
                predItem.appendChild(valueElem);
                predItem.appendChild(trendElem);

                // Add the prediction item to the container
                container.appendChild(predItem);
            } catch (error) {
                console.error('Error adding prediction item:', error);
            }
        });

        // Add a summary of the trend
        if (sortedPredictions.length > 1) {
            try {
                const firstValue = sortedPredictions[0].predicted_value;
                const lastValue = sortedPredictions[sortedPredictions.length - 1].predicted_value;
                const difference = lastValue - firstValue;
                const percentChange = (difference / firstValue) * 100;

                const summaryElem = document.createElement('div');
                summaryElem.className = 'prediction-summary';

                if (Math.abs(percentChange) < 1) {
                    summaryElem.textContent = 'Soil moisture is stable';
                    summaryElem.classList.add('trend-stable');
                } else if (percentChange > 0) {
                    summaryElem.textContent = `Soil moisture increasing by ${percentChange.toFixed(1)}%`;
                    summaryElem.classList.add('trend-up');
                } else {
                    summaryElem.textContent = `Soil moisture decreasing by ${Math.abs(percentChange).toFixed(1)}%`;
                    summaryElem.classList.add('trend-down');
                }

                container.appendChild(summaryElem);
            } catch (error) {
                console.error('Error adding prediction summary:', error);
            }
        }
    } catch (error) {
        console.error('Error updating predictions display:', error);
    }
}

// Update irrigation recommendation display
function updateIrrigationRecommendation(data) {
    try {
        if (!data) {
            console.warn('No irrigation data provided');
            return;
        }

        console.log('Updating irrigation recommendation with data:', data);

        const valueElem = document.getElementById('irrigationValue');
        const detailsElem = document.getElementById('irrigationDetails');
        const cardElem = document.querySelector('.irrigation-card');

        if (!valueElem || !detailsElem) {
            console.warn('Irrigation display elements not found');
            return;
        }

        // Handle irrigation value
        if (valueElem) {
            if (data.irrigation_recommended_mm !== undefined && data.irrigation_recommended_mm > 0) {
                valueElem.textContent = `${data.irrigation_recommended_mm.toFixed(2)} mm`;

                // Add urgency class to the value
                if (data.urgency === 'critical') {
                    valueElem.className = 'irrigation-value urgency-critical';
                } else if (data.urgency === 'high') {
                    valueElem.className = 'irrigation-value urgency-high';
                } else if (data.urgency === 'medium') {
                    valueElem.className = 'irrigation-value urgency-medium';
                } else {
                    valueElem.className = 'irrigation-value';
                }
            } else {
                valueElem.textContent = 'No irrigation needed';
                valueElem.className = 'irrigation-value urgency-none';
            }
        }

        // Handle details text
        if (detailsElem) {
            let detailsText = '';

            // Add soil moisture and field capacity info
            if (data.soil_moisture !== undefined && data.field_capacity !== undefined) {
                const soilMoisturePercent = data.soil_moisture_percent !== undefined
                    ? data.soil_moisture_percent.toFixed(1)
                    : (data.soil_moisture * 100).toFixed(1);

                const fieldCapacityPercent = data.field_capacity_percent !== undefined
                    ? data.field_capacity_percent.toFixed(1)
                    : (data.field_capacity * 100).toFixed(1);

                detailsText = `Based on soil moisture (${soilMoisturePercent}%) and field capacity (${fieldCapacityPercent}%)`;

                // Add days until critical if available
                if (data.days_until_critical !== undefined && data.days_until_critical !== null) {
                    detailsText += `<br>Days until critical level: <strong>${data.days_until_critical}</strong>`;
                }

                // Add urgency message if available
                if (data.urgency_message) {
                    detailsText += `<br><span class="urgency-message urgency-${data.urgency}">${data.urgency_message}</span>`;
                }

                // Add data source info
                if (data.data_source) {
                    detailsText += `<br><small>Data source: ${data.data_source}</small>`;
                }
            } else {
                detailsText = 'Irrigation data incomplete';
            }

            detailsElem.innerHTML = detailsText;
        }

        // Update card appearance based on irrigation status
        if (cardElem) {
            // Remove existing status classes
            cardElem.classList.remove('status-needed', 'status-not-needed', 'status-critical', 'status-high', 'status-medium', 'status-low');

            // Add status class
            if (data.irrigation_status === 'needed') {
                cardElem.classList.add('status-needed');

                // Add urgency class
                if (data.urgency) {
                    cardElem.classList.add(`status-${data.urgency}`);
                }
            } else {
                cardElem.classList.add('status-not-needed');
            }
        }
    } catch (error) {
        console.error('Error updating irrigation recommendation:', error);
    }
}

// Initialize and set up automatic refresh
document.addEventListener('DOMContentLoaded', function() {
    try {
        console.log('Initializing dashboard...');

        // Initialize gauges
        const gauges = initGauges();
        console.log('Gauges initialized');

        // Initialize charts
        initCharts();
        console.log('Charts initialized');

        // Initial data fetch
        console.log('Performing initial data fetch...');
        fetchData(gauges);

        // Set up refresh interval (every 15 seconds)
        const refreshInterval = 15000; // 15 seconds
        console.log(`Setting up automatic refresh every ${refreshInterval/1000} seconds`);

        setInterval(() => {
            console.log('Auto-refreshing data...');
            fetchData(gauges);
        }, refreshInterval);

        // Add animation end listener to remove animation class
        const predictionValue = document.getElementById('predictionValue');
        if (predictionValue) {
            predictionValue.addEventListener('animationend', function() {
                this.classList.remove('value-change');
            });
        }

        // Add manual refresh button event listener
        const refreshButton = document.getElementById('refreshButton');
        if (refreshButton) {
            refreshButton.addEventListener('click', function() {
                console.log('Manual refresh triggered');
                fetchData(gauges);
            });
        }

        console.log('Dashboard initialization complete');
    } catch (error) {
        console.error('Error initializing dashboard:', error);
    }
});

// New function to update web dashboard with unified API data
function updateWebDashboard(latestData, analyticsData) {
    try {
        console.log('🌐 Updating web dashboard with unified API data...');

        // Update main data displays
        if (latestData) {
            updateGauges(null, latestData);
            updateWeatherData(latestData);
            updateSystemInfo(latestData);
        }

        // Update with analytics data if available
        if (analyticsData && analyticsData.success) {
            console.log('📊 Using web analytics data:', {
                platform: analyticsData.platform,
                webOptimized: analyticsData.web_optimized,
                dailyDataCount: analyticsData.detailed_forecast?.length || 0
            });

            // Update forecast with detailed analytics data
            if (analyticsData.detailed_forecast) {
                updatePredictionData({ predictions: analyticsData.detailed_forecast });
            }

            // Update charts with chart-ready data
            if (analyticsData.chart_datasets) {
                updateChartsWithAnalytics(analyticsData.chart_datasets);
            }

            // Update analytics displays
            if (analyticsData.analytics) {
                updateAnalyticsDisplay(analyticsData.analytics);
            }
        }

        console.log('✅ Web dashboard updated successfully');
    } catch (error) {
        console.error('❌ Error updating web dashboard:', error);
    }
}

// Update charts with analytics data
function updateChartsWithAnalytics(chartDatasets) {
    try {
        console.log('📈 Updating charts with analytics data...');

        // Update irrigation chart if available
        if (chartDatasets.irrigation_chart && window.irrigationChart) {
            window.irrigationChart.data = chartDatasets.irrigation_chart;
            window.irrigationChart.update();
        }

        // Update cost chart if available
        if (chartDatasets.cost_chart && window.costChart) {
            window.costChart.data = chartDatasets.cost_chart;
            window.costChart.update();
        }

        // Update CO2 chart if available
        if (chartDatasets.co2_chart && window.co2Chart) {
            window.co2Chart.data = chartDatasets.co2_chart;
            window.co2Chart.update();
        }

        console.log('✅ Charts updated with analytics data');
    } catch (error) {
        console.error('❌ Error updating charts with analytics:', error);
    }
}

// Update analytics display
function updateAnalyticsDisplay(analytics) {
    try {
        console.log('📊 Updating analytics display...');

        // Update irrigation trend
        if (analytics.irrigation_trend) {
            const trendElement = document.getElementById('irrigationTrend');
            if (trendElement) {
                trendElement.innerHTML = `
                    <h4>Irrigation Trend</h4>
                    <p>Max: ${analytics.irrigation_trend.max_irrigation} m³</p>
                    <p>Min: ${analytics.irrigation_trend.min_irrigation} m³</p>
                    <p>Average: ${analytics.irrigation_trend.avg_irrigation.toFixed(1)} m³</p>
                    <p>Trend: ${analytics.irrigation_trend.trend}</p>
                `;
            }
        }

        // Update efficiency metrics
        if (analytics.efficiency_metrics) {
            const efficiencyElement = document.getElementById('efficiencyMetrics');
            if (efficiencyElement) {
                efficiencyElement.innerHTML = `
                    <h4>Efficiency Metrics</h4>
                    <p>Irrigation Frequency: ${analytics.efficiency_metrics.irrigation_frequency.toFixed(1)}%</p>
                    <p>Water Efficiency: ${analytics.efficiency_metrics.water_efficiency_score.toFixed(1)}</p>
                    <p>Cost Efficiency: ${analytics.efficiency_metrics.cost_efficiency_score.toFixed(1)}</p>
                `;
            }
        }

        console.log('✅ Analytics display updated');
    } catch (error) {
        console.error('❌ Error updating analytics display:', error);
    }
}
