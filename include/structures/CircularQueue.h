#ifndef CIRCULAR_QUEUE_H
#define CIRCULAR_QUEUE_H

// Fixed-capacity circular queue (the capacity is chosen at construction).
class CircularQueue
{
private:
    int* arr;
    int capacity;
    int front;
    int rear;
    int count;

public:
    explicit CircularQueue(int cap = 100);
    ~CircularQueue();
    CircularQueue(const CircularQueue&) = delete;
    CircularQueue& operator=(const CircularQueue&) = delete;

    bool enqueue(int value);
    bool dequeue();
    int peek();
    bool isEmpty();
    bool isFull();
    int size();
    int getCapacity();
    void display();
};

#endif
