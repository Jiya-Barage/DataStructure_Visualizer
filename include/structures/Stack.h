#ifndef STACK_H
#define STACK_H

// LIFO stack on a dynamically grown array (capacity doubles when full).
class Stack
{
private:
    int* arr;
    int capacity;
    int top;

    void grow();

public:
    explicit Stack(int initialCapacity = 8);
    ~Stack();
    Stack(const Stack&) = delete;            // owns raw memory: copying is disabled
    Stack& operator=(const Stack&) = delete;

    bool push(int value);
    bool pop();
    int peek();

    bool isEmpty();
    int size();
    int getCapacity();
    int getElement(int index);   // index 0 = bottom

    void display();
};

#endif
