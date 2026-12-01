#ifndef DEQUE_H
#define DEQUE_H

// Double-ended queue on a fixed-capacity circular buffer.
class Deque
{
private:
    int* arr;
    int capacity;
    int front;
    int rear;
    int count;

public:
    explicit Deque(int cap = 100);
    ~Deque();
    Deque(const Deque&) = delete;
    Deque& operator=(const Deque&) = delete;

    bool insertFront(int value);
    bool insertRear(int value);

    bool deleteFront();
    bool deleteRear();

    int getFront();
    int getRear();

    bool isEmpty();
    bool isFull();
    int size();

    void display();
};

#endif
