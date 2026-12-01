#include "../../include/structures/Array.h"
#include <iostream>
using namespace std;

ArrayDS::ArrayDS(int initialCapacity)
{
    capacity = initialCapacity < 1 ? 1 : initialCapacity;
    arr = new int[capacity];
    size = 0;
}

ArrayDS::~ArrayDS()
{
    delete[] arr;
}

void ArrayDS::grow()
{
    int newCapacity = capacity * 2;
    int* bigger = new int[newCapacity];
    for (int i = 0; i < size; i++)
        bigger[i] = arr[i];
    delete[] arr;
    arr = bigger;
    capacity = newCapacity;
}

bool ArrayDS::insert(int value, int position)
{
    if (position < 0 || position > size)
    {
        cout << "Invalid insertion.\n";
        return false;
    }

    if (size == capacity)
        grow();

    for (int i = size; i > position; i--)
        arr[i] = arr[i - 1];

    arr[position] = value;
    size++;
    return true;
}

bool ArrayDS::remove(int position)
{
    if (position < 0 || position >= size)
    {
        cout << "Invalid deletion.\n";
        return false;
    }

    for (int i = position; i < size - 1; i++)
        arr[i] = arr[i + 1];

    size--;
    return true;
}

int ArrayDS::search(int value)
{
    for (int i = 0; i < size; i++)
        if (arr[i] == value)
            return i;

    return -1;
}

int ArrayDS::getElement(int position)
{
    if (position < 0 || position >= size)
        return -1;

    return arr[position];
}

void ArrayDS::display()
{
    cout << "Array: ";
    for (int i = 0; i < size; i++)
        cout << arr[i] << " ";
    cout << endl;
}

int ArrayDS::getSize() { return size; }
int ArrayDS::getCapacity() { return capacity; }
