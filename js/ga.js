class GeneticAlgorithm {
    constructor(cities, options = {}) {
        this.cities = cities;
        this.populationSize = options.populationSize || 100;
        this.mutationRate = options.mutationRate || 0.1;
        this.crossoverRate = options.crossoverRate || 0.8;
        this.maxGenerations = options.maxGenerations || 1000;
        
        this.population = [];
        this.generation = 0;
        this.bestIndividual = null;
        this.fitnessHistory = [];
        this.distanceHistory = [];
        
        this.distanceMatrix = this.calculateDistanceMatrix();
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
    
    calculateFitness(distance) {
        return 1 / (distance + 1);
    }
    
    createIndividual() {
        const path = Array.from({ length: this.cities.length }, (_, i) => i);
        
        for (let i = path.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [path[i], path[j]] = [path[j], path[i]];
        }
        
        const distance = this.calculateDistance(path);
        const fitness = this.calculateFitness(distance);
        
        return { path, distance, fitness };
    }
    
    initializePopulation() {
        this.population = [];
        
        for (let i = 0; i < this.populationSize; i++) {
            this.population.push(this.createIndividual());
        }
        
        this.evaluatePopulation();
    }
    
    evaluatePopulation() {
        let totalFitness = 0;
        let best = this.population[0];
        
        for (const individual of this.population) {
            totalFitness += individual.fitness;
            if (individual.fitness > best.fitness) {
                best = individual;
            }
        }
        
        this.bestIndividual = best;
        this.avgFitness = totalFitness / this.population.length;
        this.distanceHistory.push(best.distance);
        this.fitnessHistory.push(this.avgFitness);
    }
    
    selectParent() {
        const tournamentSize = 3;
        let best = null;
        
        for (let i = 0; i < tournamentSize; i++) {
            const index = Math.floor(Math.random() * this.population.length);
            if (!best || this.population[index].fitness > best.fitness) {
                best = this.population[index];
            }
        }
        
        return best;
    }
    
    crossover(parent1, parent2) {
        if (Math.random() > this.crossoverRate) {
            return { ...parent1, path: [...parent1.path] };
        }
        
        const n = parent1.path.length;
        const start = Math.floor(Math.random() * n);
        const end = Math.floor(Math.random() * (n - start)) + start;
        
        const childPath = new Array(n).fill(-1);
        const inChild = new Set();
        
        for (let i = start; i <= end; i++) {
            childPath[i] = parent1.path[i];
            inChild.add(parent1.path[i]);
        }
        
        let p = (end + 1) % n;
        for (let i = 0; i < n; i++) {
            const pos = (end + 1 + i) % n;
            if (childPath[pos] === -1) {
                while (inChild.has(parent2.path[p])) {
                    p = (p + 1) % n;
                }
                childPath[pos] = parent2.path[p];
                inChild.add(parent2.path[p]);
                p = (p + 1) % n;
            }
        }
        
        const distance = this.calculateDistance(childPath);
        const fitness = this.calculateFitness(distance);
        
        return { path: childPath, distance, fitness };
    }
    
    mutate(individual) {
        if (Math.random() > this.mutationRate) {
            return individual;
        }
        
        const n = individual.path.length;
        const i = Math.floor(Math.random() * n);
        let j = Math.floor(Math.random() * n);
        
        while (i === j) {
            j = Math.floor(Math.random() * n);
        }
        
        const newPath = [...individual.path];
        
        if (i > j) {
            [i, j] = [j, i];
        }
        
        while (i < j) {
            [newPath[i], newPath[j]] = [newPath[j], newPath[i]];
            i++;
            j--;
        }
        
        const distance = this.calculateDistance(newPath);
        const fitness = this.calculateFitness(distance);
        
        return { path: newPath, distance, fitness };
    }
    
    createNextGeneration() {
        const newPopulation = [];
        
        newPopulation.push({ ...this.bestIndividual, path: [...this.bestIndividual.path] });
        
        while (newPopulation.length < this.populationSize) {
            const parent1 = this.selectParent();
            const parent2 = this.selectParent();
            
            const child = this.crossover(parent1, parent2);
            const mutatedChild = this.mutate(child);
            
            newPopulation.push(mutatedChild);
        }
        
        this.population = newPopulation;
        this.generation++;
        
        this.evaluatePopulation();
    }
    
    runGeneration() {
        if (this.generation === 0) {
            this.initializePopulation();
            return true;
        }
        
        if (this.generation < this.maxGenerations) {
            this.createNextGeneration();
            return true;
        }
        
        return false;
    }
    
    reset() {
        this.population = [];
        this.generation = 0;
        this.bestIndividual = null;
        this.fitnessHistory = [];
        this.distanceHistory = [];
        this.distanceMatrix = this.calculateDistanceMatrix();
    }
    
    updateCities(cities) {
        this.cities = cities;
        this.reset();
    }
    
    updateOptions(options) {
        if (options.populationSize !== undefined) this.populationSize = options.populationSize;
        if (options.mutationRate !== undefined) this.mutationRate = options.mutationRate;
        if (options.crossoverRate !== undefined) this.crossoverRate = options.crossoverRate;
        if (options.maxGenerations !== undefined) this.maxGenerations = options.maxGenerations;
    }
}
