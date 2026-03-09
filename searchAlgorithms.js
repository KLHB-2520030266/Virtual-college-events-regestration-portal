function linearSearch(array, predicate) {
  for (let index = 0; index < array.length; index += 1) {
    if (predicate(array[index], index)) {
      return index;
    }
  }
  return -1;
}

function binarySearch(sortedArray, target, getValue) {
  let low = 0;
  let high = sortedArray.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midValue = getValue(sortedArray[mid]);

    if (midValue === target) {
      return mid;
    }

    if (midValue < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}