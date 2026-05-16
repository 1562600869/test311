class CanvasRenderer {
    constructor(tspCanvasId, chartCanvasId) {
        this.tspCanvas = document.getElementById(tspCanvasId);
        this.tspCtx = this.tspCanvas.getContext('2d');
        this.chartCanvas = document.getElementById(chartCanvasId);
        this.chartCtx = this.chartCanvas.getContext('2d');
        
        this.cityColor = '#ff6b6b';
        this.gaPathColor = '#00d9ff';
        this.greedyPathColor = '#51cf66';
        this.gridColor = 'rgba(255, 255, 255, 0.05)';
        
        this.cities = [];
        this.gaPath = null;
        this.greedyPath = null;
        this.distanceHistory = [];
        this.greedyDistance = null;
        
        this.lastChartX = null;
        this.lastChartY = null;
        this.lastHistoryLength = 0;
        this.chartMaxDist = null;
        this.chartMinDist = null;
        
        this.drawGrid();
    }
    
    drawGrid() {
        const ctx = this.tspCtx;
        const width = this.tspCanvas.width;
        const height = this.tspCanvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        ctx.strokeStyle = this.gridColor;
        ctx.lineWidth = 1;
        
        const gridSize = 50;
        
        for (let x = 0; x <= width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        
        for (let y = 0; y <= height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }
    
    drawCities() {
        const ctx = this.tspCtx;
        
        for (let i = 0; i < this.cities.length; i++) {
            const city = this.cities[i];
            
            ctx.beginPath();
            ctx.arc(city.x, city.y, 8, 0, Math.PI * 2);
            ctx.fillStyle = this.cityColor;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(i.toString(), city.x, city.y);
        }
    }
    
    drawPath(path, color, lineWidth = 2, isDashed = false) {
        if (!path || path.length < 2) return;
        
        const ctx = this.tspCtx;
        
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        
        if (isDashed) {
            ctx.setLineDash([5, 5]);
        } else {
            ctx.setLineDash([]);
        }
        
        const firstCity = this.cities[path[0]];
        ctx.moveTo(firstCity.x, firstCity.y);
        
        for (let i = 1; i < path.length; i++) {
            const city = this.cities[path[i]];
            ctx.lineTo(city.x, city.y);
        }
        
        ctx.lineTo(firstCity.x, firstCity.y);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    drawAll() {
        this.drawGrid();
        
        if (this.greedyPath) {
            this.drawPath(this.greedyPath, this.greedyPathColor, 2, true);
        }
        
        if (this.gaPath) {
            this.drawPath(this.gaPath, this.gaPathColor, 2, false);
        }
        
        this.drawCities();
    }
    
    addCity(x, y) {
        this.cities.push({ x, y });
        this.drawAll();
    }
    
    clearCities() {
        this.cities = [];
        this.gaPath = null;
        this.greedyPath = null;
        this.distanceHistory = [];
        this.greedyDistance = null;
        
        this.lastChartX = null;
        this.lastChartY = null;
        this.lastHistoryLength = 0;
        this.chartMaxDist = null;
        this.chartMinDist = null;
        
        this.drawAll();
        this.clearChart();
    }
    
    setGaPath(path) {
        this.gaPath = path;
        this.drawAll();
    }
    
    setGreedyPath(path) {
        this.greedyPath = path;
        this.drawAll();
    }
    
    updateChart(distanceHistory, greedyDistance = null) {
        this.distanceHistory = distanceHistory;
        this.greedyDistance = greedyDistance;
        
        if (this.distanceHistory.length < 2) {
            this.lastChartX = null;
            this.lastChartY = null;
            this.lastHistoryLength = 0;
            this.drawChartFull();
            return;
        }
        
        if (this.lastHistoryLength === 0 || this.lastChartX === null) {
            this.drawChartFull();
        } else {
            this.drawChartIncremental();
        }
    }
    
    drawChartFull() {
        const ctx = this.chartCtx;
        const width = this.chartCanvas.width;
        const height = this.chartCanvas.height;
        const padding = { top: 20, right: 20, bottom: 30, left: 50 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        
        ctx.clearRect(0, 0, width, height);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(0, 0, width, height);
        
        if (this.distanceHistory.length < 2) {
            this.drawChartPlaceholder(padding, chartWidth, chartHeight);
            return;
        }
        
        const allDistances = [...this.distanceHistory];
        if (this.greedyDistance !== null) {
            allDistances.push(this.greedyDistance);
        }
        
        const maxDist = Math.max(...allDistances);
        const minDist = Math.min(...allDistances);
        const range = maxDist - minDist || 1;
        
        this.chartMaxDist = maxDist;
        this.chartMinDist = minDist;
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= 5; i++) {
            const y = padding.top + (chartHeight * i / 5);
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();
            
            const value = maxDist - (range * i / 5);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.font = '10px Arial';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(value.toFixed(0), padding.left - 5, y);
        }
        
        ctx.beginPath();
        ctx.strokeStyle = this.gaPathColor;
        ctx.lineWidth = 2;
        
        for (let i = 0; i < this.distanceHistory.length; i++) {
            const x = padding.left + (chartWidth * i / (this.distanceHistory.length - 1));
            const y = padding.top + chartHeight - ((this.distanceHistory[i] - minDist) / range * chartHeight);
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        
        if (this.greedyDistance !== null) {
            const y = padding.top + chartHeight - ((this.greedyDistance - minDist) / range * chartHeight);
            
            ctx.beginPath();
            ctx.strokeStyle = this.greedyPathColor;
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('代数', width / 2, height - 10);
        
        ctx.save();
        ctx.translate(12, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('距离', 0, 0);
        ctx.restore();
        
        const lastIdx = this.distanceHistory.length - 1;
        this.lastChartX = padding.left + (chartWidth * lastIdx / lastIdx);
        this.lastChartY = padding.top + chartHeight - ((this.distanceHistory[lastIdx] - minDist) / range * chartHeight);
        this.lastHistoryLength = this.distanceHistory.length;
    }
    
    drawChartIncremental() {
        const ctx = this.chartCtx;
        const width = this.chartCanvas.width;
        const height = this.chartCanvas.height;
        const padding = { top: 20, right: 20, bottom: 30, left: 50 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        
        if (this.distanceHistory.length < 2) return;
        
        const range = this.chartMaxDist - this.chartMinDist || 1;
        const lastIdx = this.distanceHistory.length - 1;
        
        const x = padding.left + (chartWidth * lastIdx / lastIdx);
        const y = padding.top + chartHeight - ((this.distanceHistory[lastIdx] - this.chartMinDist) / range * chartHeight);
        
        ctx.beginPath();
        ctx.strokeStyle = this.gaPathColor;
        ctx.lineWidth = 2;
        ctx.moveTo(this.lastChartX, this.lastChartY);
        ctx.lineTo(x, y);
        ctx.stroke();
        
        this.lastChartX = x;
        this.lastChartY = y;
        this.lastHistoryLength = this.distanceHistory.length;
    }
    
    drawChartPlaceholder(padding, chartWidth, chartHeight) {
        const ctx = this.chartCtx;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('运行算法查看进化曲线', padding.left + chartWidth / 2, padding.top + chartHeight / 2);
    }
    
    clearChart() {
        const ctx = this.chartCtx;
        ctx.clearRect(0, 0, this.chartCanvas.width, this.chartCanvas.height);
    }
}
