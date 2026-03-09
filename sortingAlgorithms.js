function mergeSort(array, compareFn) {
  if (array.length <= 1) {
    return array.slice();
  }

  const middle = Math.floor(array.length / 2);
  const left = mergeSort(array.slice(0, middle), compareFn);
  const right = mergeSort(array.slice(middle), compareFn);

  return merge(left, right, compareFn);
}

function merge(left, right, compareFn) {
  const output = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    if (compareFn(left[i], right[j]) <= 0) {
      output.push(left[i]);
      i += 1;
    } else {
      output.push(right[j]);
      j += 1;
    }
  }

  while (i < left.length) {
    output.push(left[i]);
    i += 1;
  }

  while (j < right.length) {
    output.push(right[j]);
    j += 1;
  }

  return output;
}