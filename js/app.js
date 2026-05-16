class TSPApp {
    constructor() {
        this.maxCities = 30;
        this.isRunning = false;
        this.animationId = null;
        this.startTime = null;
        
        this.ga = null;
        this.greedy = null;
        this.renderer = null;
        
        this.init();
    }
    
    init() {
        this.renderer = new CanvasRenderer('tspCanvas', 'chartCanvas');
        this.greedy = new GreedyTSP([]);
        
        this.setupEventListeners();
        this.updateStats();
    }
    
    setupEventListeners() {
        const tspCanvas = document.getElementById('tspCanvas');
        
        tspCanvas.addEventListener('click', (e) => {
            if (this.isRunning) return;
            
            if (this.renderer.cities.length >= this.maxCities) {
                alert(`最多只能添加 ${this.maxCities} 个城市`);
                return;
            }
            
            const rect = tspCanvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            this.renderer.addCity(x, y);
            this.updateCityCount();
            
            this.ga = new GeneticAlgorithm(this.renderer.cities, this.getOptions());
            this.greedy.updateCities(this.renderer.cities);
        });
        
        document.getElementById('populationSize').addEventListener('input', (e) => {
            document.getElementById('populationValue').textContent = e.target.value;
        });
        
        document.getElementById('mutationRate').addEventListener('input', (e) => {
            document.getElementById('mutationValue').textContent = parseFloat(e.target.value).toFixed(2);
        });
        
        document.getElementById('crossoverRate').addEventListener('input', (e) => {
            document.getElementById('crossoverValue').textContent = parseFloat(e.target.value).toFixed(2);
        });
        
        document.getElementById('maxGenerations').addEventListener('input', (e) => {
            document.getElementById('generationValue').textContent = e.target.value;
        });
        
        document.getElementById('startBtn').addEventListener('click', () => this.startGA());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseGA());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGA());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearAll());
        document.getElementById('greedyBtn').addEventListener('click', () => this.runGreedy());
    }
    
    getOptions() {
        return {
            populationSize: parseInt(document.getElementById('populationSize').value),
            mutationRate: parseFloat(document.getElementById('mutationRate').value),
            crossoverRate: parseFloat(document.getElementById('crossoverRate').value),
            maxGenerations: parseInt(document.getElementById('maxGenerations').value)
        };
    }
    
    updateCityCount() {
        document.getElementById('cityCount').textContent = 
            `城市数量: ${this.renderer.cities.length} / ${this.maxCities}`;
    }
    
    startGA() {
        if (this.renderer.cities.length < 3) {
            alert('请至少添加 3 个城市');
            return;
        }
        
        if (this.isRunning) return;
        
        if (!this.ga) {
            this.ga = new GeneticAlgorithm(this.renderer.cities, this.getOptions());
        } else {
            this.ga.updateOptions(this.getOptions());
        }
        
        this.isRunning = true;
        this.startTime = Date.now();
        
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        
        this.runGeneration();
    }
    
    runGeneration() {
        if (!this.isRunning) return;
        
        const hasMore = this.ga.runGeneration();
        
        this.renderer.setGaPath(this.ga.bestIndividual.path);
        this.renderer.updateChart(this.ga.distanceHistory, this.renderer.greedyDistance);
        this.updateStats();
        
        if (hasMore) {
            this.animationId = requestAnimationFrame(() => this.runGeneration());
        } else {
            this.stopGA();
        }
    }
    
    pauseGA() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    }
    
    stopGA() {
        this.isRunning = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    }
    
    resetGA() {
        this.pauseGA();
        
        if (this.renderer.cities.length > 0) {
            this.ga = new GeneticAlgorithm(this.renderer.cities, this.getOptions());
            this.renderer.gaPath = null;
            this.renderer.distanceHistory = [];
            this.renderer.lastChartX = null;
            this.renderer.lastChartY = null;
            this.renderer.lastHistoryLength = 0;
            this.renderer.drawAll();
            this.renderer.clearChart();
        }
        
        this.updateStats();
    }
    
    clearAll() {
        this.pauseGA();
        this.ga = null;
        this.renderer.clearCities();
        this.greedy.updateCities([]);
        this.updateCityCount();
        this.updateStats();
    }
    
    runGreedy() {
        if (this.renderer.cities.length < 3) {
            alert('请至少添加 3 个城市');
            return;
        }
        
        this.greedy.updateCities(this.renderer.cities);
        const result = this.greedy.solveAllStarts();
        
        this.renderer.setGreedyPath(result.path);
        this.renderer.greedyDistance = result.distance;
        
        if (this.ga && this.ga.distanceHistory.length > 0) {
            this.renderer.updateChart(this.ga.distanceHistory, result.distance);
        }
        
        document.getElementById('greedyDistance').textContent = result.distance.toFixed(2);
    }
    
    updateStats() {
        if (this.ga && this.ga.bestIndividual) {
            document.getElementById('currentGen').textContent = this.ga.generation;
            document.getElementById('bestDistance').textContent = this.ga.bestIndividual.distance.toFixed(2);
            document.getElementById('avgFitness').textContent = this.ga.avgFitness.toFixed(6);
        } else {
            document.getElementById('currentGen').textContent = '0';
            document.getElementById('bestDistance').textContent = '-';
            document.getElementById('avgFitness').textContent = '-';
        }
        
        if (this.startTime) {
            const elapsed = Date.now() - this.startTime;
            document.getElementById('runTime').textContent = elapsed + 'ms';
        } else {
            document.getElementById('runTime').textContent = '0ms';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TSPApp();
});
