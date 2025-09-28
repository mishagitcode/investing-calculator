function calculateCompoundGrowth(startCapital, monthlyPayment, annualRate, years, inflationRate = 0) {
    const monthlyRate = annualRate / 12;
    const months = years * 12;

    // Future value of initial capital
    const fvInitial = startCapital * Math.pow(1 + monthlyRate, months);

    // Future value of monthly payments
    let fvPayments;
    if (monthlyRate > 0) {
        fvPayments = monthlyPayment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    } else {
        fvPayments = monthlyPayment * months;
    }

    const nominalAmount = fvInitial + fvPayments;

    // Adjust for inflation if specified
    if (inflationRate > 0) {
        const realAmount = nominalAmount / Math.pow(1 + inflationRate, years);
        return realAmount;
    }

    return nominalAmount;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function calculateGrowth() {
    const startCapital = parseFloat(document.getElementById('startCapital').value) || 0;
    const monthlyPayment = parseFloat(document.getElementById('monthlyPayment').value) || 0;
    const yearPercent = parseFloat(document.getElementById('yearPercent').value) || 0;
    const inflationAdjusted = document.getElementById('inflationAdjusted').checked;

    if (startCapital <= 0 && monthlyPayment <= 0) {
        alert('Please enter a starting capital or monthly payment amount.');
        return;
    }

    if (yearPercent < 0) {
        alert('Please enter a valid annual ROI percentage.');
        return;
    }

    const annualRate = yearPercent / 100;
    const inflationRate = inflationAdjusted ? 0.04 : 0; // 4% annual inflation
    let results = [];

    // Calculate for each year from 1 to 50
    for (let years = 1; years <= 50; years++) {
        const finalAmount = calculateCompoundGrowth(startCapital, monthlyPayment, annualRate, years, inflationRate);
        const totalContributed = startCapital + (monthlyPayment * years * 12);
        const adjustedContributed = inflationAdjusted ? totalContributed / Math.pow(1.04, years) : totalContributed;
        const growth = finalAmount - (inflationAdjusted ? adjustedContributed : totalContributed);
        const realReturn = ((finalAmount / (inflationAdjusted ? adjustedContributed : totalContributed)) - 1) * 100;

        results.push({
            years,
            finalAmount,
            totalContributed: inflationAdjusted ? adjustedContributed : totalContributed,
            growth,
            realReturn: realReturn
        });
    }

    // Display results
    displayResults(results, startCapital, monthlyPayment, yearPercent, inflationAdjusted);
}

function displayResults(results, startCapital, monthlyPayment, yearPercent, inflationAdjusted) {
    // Show results section
    document.getElementById('resultsSection').style.display = 'block';

    // Show/hide inflation info
    const inflationInfo = document.getElementById('inflationInfo');
    inflationInfo.style.display = inflationAdjusted ? 'block' : 'none';

    // Create summary with key milestones
    const milestones = [10, 20, 30, 50];
    const lastResult = results[results.length - 1];

    const summaryHtml = `
        <h3>Your Investment Journey Summary ${inflationAdjusted ? '(Inflation Adjusted)' : ''}</h3>
        <div class="summary-grid">
            <div class="summary-item">
                <div class="label">Starting Capital</div>
                <div class="value">${formatCurrency(startCapital)}</div>
            </div>
            <div class="summary-item">
                <div class="label">Monthly Contribution</div>
                <div class="value">${formatCurrency(monthlyPayment)}</div>
            </div>
            <div class="summary-item">
                <div class="label">Annual ROI${inflationAdjusted ? ' (Real)' : ''}</div>
                <div class="value">${inflationAdjusted ? (yearPercent - 4).toFixed(1) : yearPercent}%</div>
            </div>
            <div class="summary-item">
                <div class="label">After 50 Years</div>
                <div class="value">${formatCurrency(lastResult.finalAmount)}</div>
            </div>
        </div>
        ${inflationAdjusted ? '<p style="font-size: 0.9em; margin-top: 15px; opacity: 0.9;">💡 All amounts shown in today\'s purchasing power (4% annual inflation assumed)</p>' : ''}
    `;
    document.getElementById('summary').innerHTML = summaryHtml;

    // Create table - show every 5th year plus key milestones for readability
    const tableBody = document.getElementById('resultsTable');
    const displayResults = results.filter((result, index) =>
        index === 0 || // Year 1
        (result.years <= 10) || // Years 1-10 (all)
        (result.years <= 25 && result.years % 2 === 0) || // Years 12, 14, 16, etc. up to 25
        (result.years > 25 && result.years % 5 === 0) // Every 5 years after 25
    );

    tableBody.innerHTML = displayResults.map(result => `
        <tr>
            <td><strong>${result.years} year${result.years === 1 ? '' : 's'}</strong></td>
            <td><strong>${formatCurrency(result.finalAmount)}</strong></td>
            <td>${formatCurrency(result.totalContributed)}</td>
            <td class="growth-positive">${formatCurrency(result.growth)}</td>
            <td>${result.realReturn > 0 ? '+' : ''}${result.realReturn.toFixed(1)}%</td>
        </tr>
    `).join('');

    // Create chart
    createBarChart(results, inflationAdjusted);

    // Scroll to results
    document.getElementById('resultsSection').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

function createBarChart(results, inflationAdjusted) {
    const chartContainer = document.getElementById('barChart');
    const chartView = document.querySelector('input[name="chartView"]:checked').value;

    let displayData;
    if (chartView === 'intervals') {
        // Show every 5 years: 5, 10, 15, 20, etc.
        displayData = results.filter(result => result.years % 5 === 0);
    } else {
        // Show all years but limit to every 2nd year after year 25 for readability
        displayData = results.filter((result, index) =>
            result.years <= 25 || result.years % 2 === 0
        );
    }

    const maxAmount = Math.max(...displayData.map(r => r.finalAmount));

    chartContainer.innerHTML = displayData.map(result => {
        const height = (result.finalAmount / maxAmount) * 100;
        const label = chartView === 'intervals' || result.years > 25 ? `${result.years}` : result.years;

        return `
            <div class="bar" style="height: ${height}%">
                <div class="bar-label">${label}yr</div>
                <div class="bar-value">${formatCurrency(result.finalAmount)}</div>
            </div>
        `;
    }).join('');
}

// Add event listener for chart view toggle
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('startCapital').value = '10000';
    document.getElementById('monthlyPayment').value = '500';
    document.getElementById('yearPercent').value = '10';

    // Add event listeners for chart view radio buttons
    document.querySelectorAll('input[name="chartView"]').forEach(radio => {
        radio.addEventListener('change', function() {
            // Re-create chart if results are already displayed
            if (document.getElementById('resultsSection').style.display !== 'none') {
                // Get current results and re-render chart
                calculateGrowth();
            }
        });
    });

    // Add event listener for inflation checkbox
    document.getElementById('inflationAdjusted').addEventListener('change', function() {
        // Automatically recalculate when checkbox is toggled if results are shown
        if (document.getElementById('resultsSection').style.display !== 'none') {
            calculateGrowth();
        }
    });
});

// Allow Enter key to calculate
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        calculateGrowth();
    }
});