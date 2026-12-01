#include "../../include/structures/CircularQueue.h"
#include <iostream>
using namespace std;

CircularQueue::CircularQueue(int cap)
{
    capacity = cap < 1 ? 1 : cap;
    arr = new int[capacity];
    front = 0;
    rear = -1;
    count = 0;
}

CircularQueue::~CircularQueue()
{
    delete[] arr;
}

bool CircularQueue::enqueue(int value)
{
    if (isFull())
    {
        cout << "Circular Queue overflow.\n";
        return false;
    }

    rear = (rear + 1) % capacity;
    arr[rear] = value;
    count++;
    return true;
}

bool CircularQueue::dequeue()
{
    if (isEmpty())
    {
        cout << "Circular Queue underflow.\n";
        return false;
    }

    front = (front + 1) % capacity;
    count--;
    return true;
}

int CircularQueue::peek()
{
    if (isEmpty())
    {
        cout << "Circular Queue is empty.\n";
        return -1;
    }

    return arr[front];
}

bool CircularQueue::isEmpty() { return count == 0; }
bool CircularQueue::isFull() { return count == capacity; }
int CircularQueue::size() { return count; }
int CircularQueue::getCapacity() { return capacity; }

void CircularQueue::display()
{
    if (isEmpty())
    {
        cout << "Circular Queue is empty.\n";
        return;
    }

    cout << "Circular Queue: ";
    for (int i = 0; i < count; i++)
        cout << arr[(front + i) % capacity] << " ";
    cout << endl;
}
