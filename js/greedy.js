class GreedyTSP {
    constructor(cities) {
        this.cities = cities;
        this.distanceMatrix = this.calculateDistanceMatrix();
        this.bestPath = null;
        this.bestDistance = null;
    }
    
    calculateDistanceMatrix() {
        const n = this.cities.length;
        const matrix = new Array(n);
        
        for (let i = 0; i < n; i++) {
            matrix[i] = new Array(n);
            for (let j = 0; j < n; j++) {
                const dx = this.cities[i].x - this.cities[j].x;
                const dy = this.cities[i].y - this.cities[j].y;
                matrix[i][j] = Math.sqrt(dx * dx + dy * dy);
            }
        }
        
        return matrix;
    }
    
    calculateDistance(path) {
        let distance = 0;
        const n = path.length;
        
        for (let i = 0; i < n; i++) {
            distance += this.distanceMatrix[path[i]][path[(i + 1) % n]];
        }
        
        return distance;
    }
    
    solve(startCity = 0) {
        const n = this.cities.length;
        if (n < 2) {
            this.bestPath = [0];
            this.bestDistance = 0;
            return { path: this.bestPath, distance: 0 };
        }
        
        const visited = new Set();
        const path = [startCity];
        visited.add(startCity);
        
        let currentCity = startCity;
        
        while (visited.size < n) {
            let nearestCity = -1;
            let minDistance = Infinity;
            
            for (let i = 0; i < n; i++) {
                if (!visited.has(i) && this.distanceMatrix[currentCity][i] < minDistance) {
                    minDistance = this.distanceMatrix[currentCity][i];
                    nearestCity = i;
                }
            }
            
            if (nearestCity !== -1) {
                path.push(nearestCity);
                visited.add(nearestCity);
                currentCity = nearestCity;
            } else {
                break;
            }
        }
        
        const distance = this.calculateDistance(path);
        this.bestPath = path;
        this.bestDistance = distance;
        
        return { path, distance };
    }
    
    solveAllStarts() {
        const n = this.cities.length;
        let bestPath = null;
        let bestDistance = Infinity;
        
        for (let i = 0; i < n; i++) {
            const result = this.solve(i);
            if (result.distance < bestDistance) {
                bestDistance = result.distance;
                bestPath = result.path;
            }
        }
        
        this.bestPath = bestPath;
        this.bestDistance = bestDistance;
        
        return { path: bestPath, distance: bestDistance };
    }
    
    updateCities(cities) {
        this.cities = cities;
        this.distanceMatrix = this.calculateDistanceMatrix();
        this.bestPath = null;
        this.bestDistance = null;
    }
}
