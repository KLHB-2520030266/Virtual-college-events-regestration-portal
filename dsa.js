
// LINEAR SEARCH

function linearSearch(arr,key){

for(let i=0;i<arr.length;i++){

if(arr[i]==key)
return i;

}

return -1;

}



// BINARY SEARCH

function binarySearch(arr,key){

let low=0;
let high=arr.length-1;

while(low<=high){

let mid=Math.floor((low+high)/2);

if(arr[mid]==key)
return mid;

else if(arr[mid]<key)
low=mid+1;

else
high=mid-1;

}

return -1;

}



// BUBBLE SORT

function bubbleSort(arr){

for(let i=0;i<arr.length;i++){

for(let j=0;j<arr.length-i-1;j++){

if(arr[j]>arr[j+1]){

let temp=arr[j];
arr[j]=arr[j+1];
arr[j+1]=temp;

}

}

}

return arr;

}



// SELECTION SORT

function selectionSort(arr){

for(let i=0;i<arr.length;i++){

let min=i;

for(let j=i+1;j<arr.length;j++){

if(arr[j]<arr[min])
min=j;

}

let temp=arr[i];
arr[i]=arr[min];
arr[min]=temp;

}

return arr;

}



// INSERTION SORT

function insertionSort(arr){

for(let i=1;i<arr.length;i++){

let key=arr[i];
let j=i-1;

while(j>=0 && arr[j]>key){

arr[j+1]=arr[j];
j--;

}

arr[j+1]=key;

}

return arr;

}