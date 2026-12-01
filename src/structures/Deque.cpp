#include "../../include/structures/Deque.h"
#include <iostream>
using namespace std;

Deque::Deque(int cap)
{
    capacity = cap < 1 ? 1 : cap;
    arr = new int[capacity];
    front = 0;
    rear = -1;
    count = 0;
}

Deque::~Deque()
{
    delete[] arr;
}

bool Deque::insertFront(int value)
{
    if (isFull())
    {
        cout << "Deque overflow.\n";
        return false;
    }

    if (isEmpty())
    {
        front = 0;
        rear = 0;
    }
    else
    {
        front = (front - 1 + capacity) % capacity;
    }

    arr[front] = value;
    count++;
    return true;
}

bool Deque::insertRear(int value)
{
    if (isFull())
    {
        cout << "Deque overflow.\n";
        return false;
    }

    if (isEmpty())
    {
        front = 0;
        rear = 0;
    }
    else
    {
        rear = (rear + 1) % capacity;
    }

    arr[rear] = value;
    count++;
    return true;
}

bool Deque::deleteFront()
{
    if (isEmpty())
    {
        cout << "Deque underflow.\n";
        return false;
    }

    if (count == 1)
    {
        front = 0;
        rear = -1;
    }
    else
    {
        front = (front + 1) % capacity;
    }

    count--;
    return true;
}

bool Deque::deleteRear()
{
    if (isEmpty())
    {
        cout << "Deque underflow.\n";
        return false;
    }

    if (count == 1)
    {
        front = 0;
        rear = -1;
    }
    else
    {
        rear = (rear - 1 + capacity) % capacity;
    }

    count--;
    return true;
}

int Deque::getFront()
{
    if (isEmpty())
    {
        cout << "Deque is empty.\n";
        return -1;
    }

    return arr[front];
}

int Deque::getRear()
{
    if (isEmpty())
    {
        cout << "Deque is empty.\n";
        return -1;
    }

    return arr[rear];
}

bool Deque::isEmpty()
{
    return count == 0;
}

bool Deque::isFull()
{
    return count == capacity;
}

int Deque::size() { return count; }

void Deque::display()
{
    if (isEmpty())
    {
        cout << "Deque is empty.\n";
        return;
    }

    cout << "Deque: ";

    for (int i = 0; i < count; i++)
    {
        int index = (front + i) % capacity;
        cout << arr[index] << " ";
    }

    cout << endl;
}
