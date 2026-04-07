export type AnimationStep = {
  type: 'compare' | 'swap' | 'overwrite' | 'active';
  indices: number[];
  values?: number[];
};

export type Algorithm = 
  | 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick' | 'heap'
  | 'shell' | 'cocktail' | 'comb' | 'gnome' | 'bogo' | 'stooge' | 'sleep'
  | 'radix' | 'oddeven' | 'pancake' | 'slow' | 'cycle' | 'bitonic';

// --- Wave 1 ---

export const bubbleSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const n = aux.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      animations.push({ type: 'compare', indices: [j, j + 1] });
      if (aux[j] > aux[j + 1]) {
        animations.push({ type: 'swap', indices: [j, j + 1], values: [aux[j + 1], aux[j]] });
        [aux[j], aux[j + 1]] = [aux[j + 1], aux[j]];
      }
    }
  }
  return animations;
};

export const selectionSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const n = aux.length;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      animations.push({ type: 'compare', indices: [minIdx, j] });
      if (aux[j] < aux[minIdx]) {
        minIdx = j;
      }
    }
    animations.push({ type: 'swap', indices: [i, minIdx], values: [aux[minIdx], aux[i]] });
    [aux[i], aux[minIdx]] = [aux[minIdx], aux[i]];
  }
  return animations;
};

export const insertionSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const n = aux.length;

  for (let i = 1; i < n; i++) {
    let key = aux[i];
    let j = i - 1;
    animations.push({ type: 'active', indices: [i] });
    
    while (j >= 0 && aux[j] > key) {
      animations.push({ type: 'compare', indices: [j, j + 1] });
      animations.push({ type: 'overwrite', indices: [j + 1], values: [aux[j]] });
      aux[j + 1] = aux[j];
      j--;
    }
    animations.push({ type: 'overwrite', indices: [j + 1], values: [key] });
    aux[j + 1] = key;
  }
  return animations;
};

export const mergeSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  
  const merge = (start: number, mid: number, end: number) => {
    const left = aux.slice(start, mid + 1);
    const right = aux.slice(mid + 1, end + 1);
    let i = 0, j = 0, k = start;

    while (i < left.length && j < right.length) {
      animations.push({ type: 'compare', indices: [start + i, mid + 1 + j] });
      if (left[i] <= right[j]) {
        animations.push({ type: 'overwrite', indices: [k], values: [left[i]] });
        aux[k++] = left[i++];
      } else {
        animations.push({ type: 'overwrite', indices: [k], values: [right[j]] });
        aux[k++] = right[j++];
      }
    }

    while (i < left.length) {
      animations.push({ type: 'overwrite', indices: [k], values: [left[i]] });
      aux[k++] = left[i++];
    }
    while (j < right.length) {
      animations.push({ type: 'overwrite', indices: [k], values: [right[j]] });
      aux[k++] = right[j++];
    }
  };

  const sort = (start: number, end: number) => {
    if (start >= end) return;
    const mid = Math.floor((start + end) / 2);
    sort(start, mid);
    sort(mid + 1, end);
    merge(start, mid, end);
  };

  sort(0, aux.length - 1);
  return animations;
};

export const quickSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];

  const partition = (low: number, high: number) => {
    const pivot = aux[high];
    animations.push({ type: 'active', indices: [high] });
    let i = low - 1;

    for (let j = low; j < high; j++) {
      animations.push({ type: 'compare', indices: [j, high] });
      if (aux[j] < pivot) {
        i++;
        animations.push({ type: 'swap', indices: [i, j], values: [aux[j], aux[i]] });
        [aux[i], aux[j]] = [aux[j], aux[i]];
      }
    }
    animations.push({ type: 'swap', indices: [i + 1, high], values: [aux[high], aux[i + 1]] });
    [aux[i + 1], aux[high]] = [aux[high], aux[i + 1]];
    return i + 1;
  };

  const sort = (low: number, high: number) => {
    if (low < high) {
      const pi = partition(low, high);
      sort(low, pi - 1);
      sort(pi + 1, high);
    }
  };

  sort(0, aux.length - 1);
  return animations;
};

export const heapSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const n = aux.length;

  const heapify = (size: number, i: number) => {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < size) {
      animations.push({ type: 'compare', indices: [largest, left] });
      if (aux[left] > aux[largest]) largest = left;
    }

    if (right < size) {
      animations.push({ type: 'compare', indices: [largest, right] });
      if (aux[right] > aux[largest]) largest = right;
    }

    if (largest !== i) {
      animations.push({ type: 'swap', indices: [i, largest], values: [aux[largest], aux[i]] });
      [aux[i], aux[largest]] = [aux[largest], aux[i]];
      heapify(size, largest);
    }
  };

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i);
  }

  for (let i = n - 1; i > 0; i--) {
    animations.push({ type: 'swap', indices: [0, i], values: [aux[i], aux[0]] });
    [aux[0], aux[i]] = [aux[i], aux[0]];
    heapify(i, 0);
  }

  return animations;
};

// --- Wave 2 ---

export const shellSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const n = aux.length;

  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < n; i++) {
      let temp = aux[i];
      let j;
      animations.push({ type: 'active', indices: [i] });
      for (j = i; j >= gap && aux[j - gap] > temp; j -= gap) {
        animations.push({ type: 'compare', indices: [j - gap, i] });
        animations.push({ type: 'overwrite', indices: [j], values: [aux[j - gap]] });
        aux[j] = aux[j - gap];
      }
      animations.push({ type: 'overwrite', indices: [j], values: [temp] });
      aux[j] = temp;
    }
  }
  return animations;
};

export const cocktailShakerSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  let swapped = true;
  let start = 0;
  let end = aux.length;

  while (swapped) {
    swapped = false;
    for (let i = start; i < end - 1; ++i) {
      animations.push({ type: 'compare', indices: [i, i + 1] });
      if (aux[i] > aux[i + 1]) {
        animations.push({ type: 'swap', indices: [i, i + 1], values: [aux[i + 1], aux[i]] });
        [aux[i], aux[i + 1]] = [aux[i + 1], aux[i]];
        swapped = true;
      }
    }
    if (!swapped) break;
    swapped = false;
    --end;
    for (let i = end - 1; i >= start; --i) {
      animations.push({ type: 'compare', indices: [i, i + 1] });
      if (aux[i] > aux[i + 1]) {
        animations.push({ type: 'swap', indices: [i, i + 1], values: [aux[i + 1], aux[i]] });
        [aux[i], aux[i + 1]] = [aux[i + 1], aux[i]];
        swapped = true;
      }
    }
    ++start;
  }
  return animations;
};

export const combSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  let n = aux.length;
  let gap = n;
  let shrink = 1.3;
  let sorted = false;

  while (!sorted) {
    gap = Math.floor(gap / shrink);
    if (gap <= 1) {
      gap = 1;
      sorted = true;
    }

    for (let i = 0; i + gap < n; i++) {
      animations.push({ type: 'compare', indices: [i, i + gap] });
      if (aux[i] > aux[i + gap]) {
        animations.push({ type: 'swap', indices: [i, i + gap], values: [aux[i + gap], aux[i]] });
        [aux[i], aux[i + gap]] = [aux[i + gap], aux[i]];
        sorted = false;
      }
    }
  }
  return animations;
};

export const gnomeSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  let index = 0;
  while (index < aux.length) {
    if (index === 0) index++;
    animations.push({ type: 'compare', indices: [index, index - 1] });
    if (aux[index] >= aux[index - 1]) {
      index++;
    } else {
      animations.push({ type: 'swap', indices: [index, index - 1], values: [aux[index - 1], aux[index]] });
      [aux[index], aux[index - 1]] = [aux[index - 1], aux[index]];
      index--;
    }
  }
  return animations;
};

export const bogoSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const isSorted = (arr: number[]) => {
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) return false;
    }
    return true;
  };
  const shuffle = (arr: number[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      animations.push({ type: 'swap', indices: [i, j], values: [arr[j], arr[i]] });
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  };

  let attempts = 0;
  const maxAttempts = 50; 
  while (!isSorted(aux) && attempts < maxAttempts) {
    shuffle(aux);
    attempts++;
  }
  return animations;
};

export const stoogeSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];

  const sort = (l: number, h: number) => {
    if (l >= h) return;

    animations.push({ type: 'compare', indices: [l, h] });
    if (aux[l] > aux[h]) {
      animations.push({ type: 'swap', indices: [l, h], values: [aux[h], aux[l]] });
      [aux[l], aux[h]] = [aux[h], aux[l]];
    }

    if (h - l + 1 > 2) {
      let t = Math.floor((h - l + 1) / 3);
      sort(l, h - t);
      sort(l + t, h);
      sort(l, h - t);
    }
  };

  sort(0, aux.length - 1);
  return animations;
};

export const sleepSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const items = aux.map((val, idx) => ({ val, idx }));
  items.sort((a, b) => a.val - b.val);

  items.forEach((item, sortedIdx) => {
    for (let i = 0; i < Math.floor(item.val / 2); i++) {
      animations.push({ type: 'active', indices: [item.idx] });
    }
    animations.push({ type: 'overwrite', indices: [sortedIdx], values: [item.val] });
  });

  return animations;
};

// --- Wave 3 ---

export const radixSortLSD = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const maxVal = Math.max(...aux);

  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    const buckets: number[][] = Array.from({ length: 10 }, () => []);
    
    for (let i = 0; i < aux.length; i++) {
      animations.push({ type: 'active', indices: [i] });
      const digit = Math.floor(aux[i] / exp) % 10;
      buckets[digit].push(aux[i]);
    }

    let k = 0;
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < buckets[i].length; j++) {
        animations.push({ type: 'overwrite', indices: [k], values: [buckets[i][j]] });
        aux[k++] = buckets[i][j];
      }
    }
  }
  return animations;
};

export const oddEvenSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  let sorted = false;

  while (!sorted) {
    sorted = true;
    for (let i = 1; i < aux.length - 1; i += 2) {
      animations.push({ type: 'compare', indices: [i, i + 1] });
      if (aux[i] > aux[i + 1]) {
        animations.push({ type: 'swap', indices: [i, i + 1], values: [aux[i + 1], aux[i]] });
        [aux[i], aux[i + 1]] = [aux[i + 1], aux[i]];
        sorted = false;
      }
    }
    for (let i = 0; i < aux.length - 1; i += 2) {
      animations.push({ type: 'compare', indices: [i, i + 1] });
      if (aux[i] > aux[i + 1]) {
        animations.push({ type: 'swap', indices: [i, i + 1], values: [aux[i + 1], aux[i]] });
        [aux[i], aux[i + 1]] = [aux[i + 1], aux[i]];
        sorted = false;
      }
    }
  }
  return animations;
};

export const pancakeSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];
  const flip = (n: number) => {
    let i = 0;
    while (i < n) {
      animations.push({ type: 'swap', indices: [i, n], values: [aux[n], aux[i]] });
      [aux[i], aux[n]] = [aux[n], aux[i]];
      i++;
      n--;
    }
  };

  for (let currSize = aux.length; currSize > 1; --currSize) {
    let maxIdx = 0;
    for (let i = 1; i < currSize; i++) {
      animations.push({ type: 'compare', indices: [maxIdx, i] });
      if (aux[i] > aux[maxIdx]) maxIdx = i;
    }

    if (maxIdx !== currSize - 1) {
      if (maxIdx !== 0) flip(maxIdx);
      flip(currSize - 1);
    }
  }
  return animations;
};

export const slowSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];

  const sort = (i: number, j: number) => {
    if (i >= j) return;
    const m = Math.floor((i + j) / 2);
    sort(i, m);
    sort(m + 1, j);

    animations.push({ type: 'compare', indices: [m, j] });
    if (aux[m] > aux[j]) {
      animations.push({ type: 'swap', indices: [m, j], values: [aux[j], aux[m]] });
      [aux[m], aux[j]] = [aux[j], aux[m]];
    }
    sort(i, j - 1);
  };

  sort(0, aux.length - 1);
  return animations;
};

export const cycleSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];

  for (let cycleStart = 0; cycleStart <= aux.length - 2; cycleStart++) {
    let item = aux[cycleStart];
    let pos = cycleStart;

    for (let i = cycleStart + 1; i < aux.length; i++) {
      animations.push({ type: 'compare', indices: [cycleStart, i] });
      if (aux[i] < item) pos++;
    }

    if (pos === cycleStart) continue;

    while (item === aux[pos]) pos++;
    animations.push({ type: 'overwrite', indices: [pos], values: [item] });
    [item, aux[pos]] = [aux[pos], item];

    while (pos !== cycleStart) {
      pos = cycleStart;
      for (let i = cycleStart + 1; i < aux.length; i++) {
        animations.push({ type: 'compare', indices: [cycleStart, i] });
        if (aux[i] < item) pos++;
      }
      while (item === aux[pos]) pos++;
      animations.push({ type: 'overwrite', indices: [pos], values: [item] });
      [item, aux[pos]] = [aux[pos], item];
    }
  }
  return animations;
};

export const bitonicSort = (array: number[]): AnimationStep[] => {
  const animations: AnimationStep[] = [];
  const aux = [...array];

  const compAndSwap = (i: number, j: number, dir: number) => {
    animations.push({ type: 'compare', indices: [i, j] });
    if ((dir === 1 && aux[i] > aux[j]) || (dir === 0 && aux[i] < aux[j])) {
      animations.push({ type: 'swap', indices: [i, j], values: [aux[j], aux[i]] });
      [aux[i], aux[j]] = [aux[j], aux[i]];
    }
  };

  const merge = (low: number, cnt: number, dir: number) => {
    if (cnt > 1) {
      const k = Math.floor(cnt / 2);
      for (let i = low; i < low + k; i++) {
        compAndSwap(i, i + k, dir);
      }
      merge(low, k, dir);
      merge(low + k, k, dir);
    }
  };

  const sort = (low: number, cnt: number, dir: number) => {
    if (cnt > 1) {
      const k = Math.floor(cnt / 2);
      sort(low, k, 1);
      sort(low + k, k, 0);
      merge(low, cnt, dir);
    }
  };

  sort(0, aux.length, 1);
  return animations;
};

// --- ALGORITHMS CONFIG ---

export const ALGORITHMS: Record<Algorithm, { 
  name: string; 
  fn: (arr: number[]) => AnimationStep[];
  complexity: { time: string; space: string; }
}> = {
  bubble: { 
    name: 'Bubble Sort', 
    fn: bubbleSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  selection: { 
    name: 'Selection Sort', 
    fn: selectionSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  insertion: { 
    name: 'Insertion Sort', 
    fn: insertionSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  merge: { 
    name: 'Merge Sort', 
    fn: mergeSort,
    complexity: { time: 'O(n log n)', space: 'O(n)' }
  },
  quick: { 
    name: 'Quick Sort', 
    fn: quickSort,
    complexity: { time: 'O(n log n)', space: 'O(log n)' }
  },
  heap: { 
    name: 'Heap Sort', 
    fn: heapSort,
    complexity: { time: 'O(n log n)', space: 'O(1)' }
  },
  shell: { 
    name: 'Shell Sort', 
    fn: shellSort,
    complexity: { time: 'O(n log n)', space: 'O(1)' }
  },
  cocktail: { 
    name: 'Cocktail Sort', 
    fn: cocktailShakerSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  comb: { 
    name: 'Comb Sort', 
    fn: combSort,
    complexity: { time: 'O(n log n)', space: 'O(1)' }
  },
  gnome: { 
    name: 'Gnome Sort', 
    fn: gnomeSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  radix: { 
    name: 'Radix Sort (LSD)', 
    fn: radixSortLSD,
    complexity: { time: 'O(nk)', space: 'O(n+k)' }
  },
  oddeven: { 
    name: 'Odd-Even Sort', 
    fn: oddEvenSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  pancake: { 
    name: 'Pancake Sort', 
    fn: pancakeSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  cycle: { 
    name: 'Cycle Sort', 
    fn: cycleSort,
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  bitonic: { 
    name: 'Bitonic Sort', 
    fn: bitonicSort,
    complexity: { time: 'O(log² n)', space: 'O(n log² n)' }
  },
  bogo: { 
    name: 'Bogo Sort (Fun)', 
    fn: bogoSort,
    complexity: { time: 'O(n!)', space: 'O(1)' }
  },
  stooge: { 
    name: 'Stooge Sort (Fun)', 
    fn: stoogeSort,
    complexity: { time: 'O(n^2.7)', space: 'O(n)' }
  },
  sleep: { 
    name: 'Sleep Sort (Fun)', 
    fn: sleepSort,
    complexity: { time: 'O(max(n, val))', space: 'O(n)' }
  },
  slow: { 
    name: 'Slow Sort (Fun)', 
    fn: slowSort,
    complexity: { time: 'O(n^(log n))', space: 'O(log n)' }
  },
};
