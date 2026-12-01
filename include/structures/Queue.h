#ifndef QUEUE_H
#define QUEUE_H

// FIFO queue on a growable circular buffer: enqueue and dequeue are O(1) amortised
// and no space is wasted as the front moves forward.
class Queue
{
private:
    int* arr;
    int capacity;
    int front;
    int count;

    void grow();

public:
    explicit Queue(int initialCapacity = 8);
    ~Queue();
    Queue(const Queue&) = delete;
    Queue& operator=(const Queue&) = delete;

    bool enqueue(int value);
    bool dequeue();
    int peek();

    bool isEmpty();
    int size();
    int getCapacity();
    int getElement(int index);   // index 0 = front

    void display();
};

#endif
