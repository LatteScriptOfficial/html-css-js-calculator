class LatteCalculator {
    constructor(previousElement, currentElement) {
        this.previousElement = previousElement;
        this.currentElement = currentElement;
        this.clear();
    }

    clear() {
        this.current = '0';
        this.previous = '';
        this.operation = null;
        this.waitingForOperand = false;
        this.clearOnNextInput = false;
        this.updateDisplay();
    }

    delete() {
        if (this.clearOnNextInput) {
            this.clearOnNextInput = false;
        }
        if (this.current === '0') return;
        if (this.current.length === 1 || (this.current.length === 2 && this.current.startsWith('-'))) {
            this.current = '0';
        } else {
            this.current = this.current.slice(0, -1);
        }
        this.updateDisplay();
    }

    appendNumber(num) {
        if (this.clearOnNextInput) {
            this.current = num === '.' ? '0.' : num;
            this.clearOnNextInput = false;
            this.updateDisplay();
            return;
        }

        if (this.waitingForOperand) {
            this.current = num === '.' ? '0.' : num;
            this.waitingForOperand = false;
            this.updateDisplay();
            return;
        }
        if (num === '.' && this.current.includes('.')) return;
        if (this.current === '0' && num !== '.') {
            this.current = num;
        } else {
            this.current += num;
        }
        this.updateDisplay();
    }

    chooseOperation(op) {
        if (this.clearOnNextInput) {
            this.previous = this.current;
            this.operation = op;
            this.waitingForOperand = true;
            this.clearOnNextInput = false;
            this.updateDisplay();
            return;
        }

        if (this.current === '' && this.waitingForOperand) {
            this.operation = op;
            this.updateDisplay();
            return;
        }

        if (this.previous !== '' && !this.waitingForOperand) {
            this.computeIntermediate();
        } else {
            this.previous = this.current;
        }
        
        this.operation = op;
        this.waitingForOperand = true;
        this.updateDisplay();
    }

    percentage() {
        if (this.clearOnNextInput) {
            this.clearOnNextInput = false;
        }
        if (this.current === '') return;
        const current = parseFloat(this.current);
        if (isNaN(current)) return;
        
        if (this.previous !== '' && this.operation) {
            const prev = parseFloat(this.previous);
            let result;
            
            if (this.operation === '+' || this.operation === '-') {
                const percentValue = prev * (current / 100);
                result = this.operation === '+' ? prev + percentValue : prev - percentValue;
            } 
            else if (this.operation === '×' || this.operation === '÷') {
                const percentValue = current / 100;
                result = this.operation === '×' ? prev * percentValue : prev / percentValue;
            }
            
            result = Math.round(result * 1000000000000) / 1000000000000;
            this.current = String(result);
            this.previous = '';
            this.operation = null;
        } else {
            this.current = String(current / 100);
        }
        this.clearOnNextInput = true;
        this.updateDisplay();
    }

    computeIntermediate() {
        const prev = parseFloat(this.previous);
        const current = parseFloat(this.current);
        if (isNaN(prev) || isNaN(current)) return;

        let result;
        switch (this.operation) {
            case '+': result = prev + current; break;
            case '-': result = prev - current; break;
            case '×': result = prev * current; break;
            case '÷': 
                if (current === 0) return;
                result = prev / current; 
                break;
            default: return;
        }
        this.previous = String(Math.round(result * 1000000000000) / 1000000000000);
    }

    compute() {
        let prev = parseFloat(this.previous);
        if (isNaN(prev)) return;
        
        let current = parseFloat(this.current);
        if (isNaN(current) || this.waitingForOperand) {
            current = prev;
        }
        
        let result;
        switch (this.operation) {
            case '+': result = prev + current; break;
            case '-': result = prev - current; break;
            case '×': result = prev * current; break;
            case '÷':
                if (current === 0) {
                    this.current = 'Error';
                    this.previous = '';
                    this.operation = null;
                    this.updateDisplay();
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
            }
        
        result = Math.round(result * 1000000000000) / 1000000000000;
        
        this.current = String(result);
        this.operation = null;
        this.previous = '';
        this.waitingForOperand = false;
        this.clearOnNextInput = true;
        this.updateDisplay();
    }

    formatNumber(num) {
        if (num === 'Error') return num;
        if (num === '') return '';
        
        const stringNum = num.toString();
        const parts = stringNum.split('.');
        const integerPart = parts[0];
        const decimalPart = parts[1];
        
        const parsedInteger = parseInt(integerPart);
        const formattedInteger = isNaN(parsedInteger) ? integerPart : parsedInteger.toLocaleString('es-ES');
        
        if (decimalPart != null) {
            return formattedInteger + '.' + decimalPart;
        }
        return formattedInteger;
    }

    updateDisplay() {
        if (this.waitingForOperand && this.current !== '') {
            this.currentElement.textContent = this.formatNumber(this.current);
        } else if (this.current === '' && this.previous !== '') {
            this.currentElement.textContent = this.formatNumber(this.previous);
        } else {
            this.currentElement.textContent = this.formatNumber(this.current);
        }
        
        if (this.operation != null && this.previous !== '') {
            this.previousElement.textContent = this.formatNumber(this.previous) + ' ' + this.operation;
        } else {
            this.previousElement.textContent = '';
        }
    }
}

const previousOperand = document.getElementById('previousOperand');
const currentOperand = document.getElementById('currentOperand');
const calculator = new LatteCalculator(previousOperand, currentOperand);

document.querySelectorAll('.number').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.textContent);
    });
});

document.querySelectorAll('.operator').forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.textContent);
    });
});

document.querySelector('.equals').addEventListener('click', () => {
    calculator.compute();
});

document.querySelector('.clear').addEventListener('click', () => {
    calculator.clear();
});

document.querySelector('.delete').addEventListener('click', () => {
    calculator.delete();
});

document.querySelector('.percentage').addEventListener('click', () => {
    calculator.percentage();
});

document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
        calculator.appendNumber(e.key);
    } else if (e.key === '.') {
        calculator.appendNumber('.');
    } else if (e.key === '+') {
        calculator.chooseOperation('+');
    } else if (e.key === '-') {
        calculator.chooseOperation('-');
    } else if (e.key === '*') {
        calculator.chooseOperation('×');
    } else if (e.key === '/') {
        e.preventDefault();
        calculator.chooseOperation('÷');
    } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculator.compute();
    } else if (e.key === 'Backspace') {
        calculator.delete();
    } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        calculator.clear();
    } else if (e.key === '%') {
        calculator.percentage();
    }
});