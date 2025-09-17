// admin/charts.js (show skeleton, then charts)
document.addEventListener('DOMContentLoaded', () => {
  const pieSkeleton = document.getElementById('pieChartSkeleton');
  const lineSkeleton = document.getElementById('lineChartSkeleton');
  const barSkeleton = document.getElementById('barChartSkeleton');
  const pieChart = document.getElementById('pieChart');
  const lineChart = document.getElementById('lineChart');
  const barChart = document.getElementById('barChart');

  setTimeout(() => {
    pieSkeleton.classList.add('hidden');
    lineSkeleton.classList.add('hidden');
    barSkeleton.classList.add('hidden');
    pieChart.classList.remove('hidden');
    lineChart.classList.remove('hidden');
    barChart.classList.remove('hidden');

    // Initialize charts here (Chart.js)
    // ...
  }, 1500);
});
