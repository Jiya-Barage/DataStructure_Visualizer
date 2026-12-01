#include "../../include/structures/Stack.h"
#include <iostream>

using namespace std;

Stack::Stack(int initialCapacity)
{
    capacity = initialCapacity < 1 ? 1 : initialCapacity;
    arr = new int[capacity];
    top = -1;
}

Stack::~Stack()
{
    delete[] arr;
}

void Stack::grow()
{
    int newCapacity = capacity * 2;
    int* bigger = new int[newCapacity];
    for (int i = 0; i <= top; i++)
        bigger[i] = arr[i];
    delete[] arr;
    arr = bigger;
    capacity = newCapacity;
}

bool Stack::push(int value)
{
    if (top + 1 == capacity)
        grow();

    arr[++top] = value;
    return true;
}

bool Stack::pop()
{
    if (isEmpty())
    {
        cout << "Stack underflow.\n";
        return false;
    }

    top--;
    return true;
}

int Stack::peek()
{
    if (isEmpty())
    {
        cout << "Stack is empty.\n";
        return -1;
    }

    return arr[top];
}

bool Stack::isEmpty() { return top == -1; }
int Stack::size() { return top + 1; }
int Stack::getCapacity() { return capacity; }

int Stack::getElement(int index)
{
    if (index < 0 || index >= size())
        return -1;

    return arr[index];
}

void Stack::display()
{
    if (isEmpty())
    {
        cout << "Stack is empty.\n";
        return;
    }

    cout << "Stack (top first): ";
    for (int i = top; i >= 0; i--)
        cout << arr[i] << " ";
    cout << endl;
}
