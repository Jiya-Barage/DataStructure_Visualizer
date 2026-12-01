#include "../../include/structures/Queue.h"
#include <iostream>

using namespace std;

Queue::Queue(int initialCapacity)
{
    capacity = initialCapacity < 1 ? 1 : initialCapacity;
    arr = new int[capacity];
    front = 0;
    count = 0;
}

Queue::~Queue()
{
    delete[] arr;
}

void Queue::grow()
{
    int newCapacity = capacity * 2;
    int* bigger = new int[newCapacity];
    for (int i = 0; i < count; i++)
        bigger[i] = arr[(front + i) % capacity];   // unwrap into the new buffer
    delete[] arr;
    arr = bigger;
    capacity = newCapacity;
    front = 0;
}

bool Queue::enqueue(int value)
{
    if (count == capacity)
        grow();

    arr[(front + count) % capacity] = value;
    count++;
    return true;
}

bool Queue::dequeue()
{
    if (isEmpty())
    {
        cout << "Queue underflow.\n";
        return false;
    }

    front = (front + 1) % capacity;
    count--;
    return true;
}

int Queue::peek()
{
    if (isEmpty())
    {
        cout << "Queue is empty.\n";
        return -1;
    }

    return arr[front];
}

bool Queue::isEmpty() { return count == 0; }
int Queue::size() { return count; }
int Queue::getCapacity() { return capacity; }

int Queue::getElement(int index)
{
    if (index < 0 || index >= count)
        return -1;

    return arr[(front + index) % capacity];
}

void Queue::display()
{
    if (isEmpty())
    {
        cout << "Queue is empty.\n";
        return;
    }

    cout << "Queue (front first): ";
    for (int i = 0; i < count; i++)
        cout << arr[(front + i) % capacity] << " ";
    cout << endl;
}
