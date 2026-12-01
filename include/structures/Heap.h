#ifndef HEAP_H
#define HEAP_H

// Binary heap (max-heap by default, min-heap if constructed with false).
// Storage grows automatically.
class Heap
{
private:
    int* arr;
    int capacity;
    int count;
    bool maxHeap;

    bool higher(int a, int b);
    void heapifyUp(int index);
    void heapifyDown(int index);
    void grow();

public:
    explicit Heap(bool isMax = true, int initialCapacity = 16);
    ~Heap();
    Heap(const Heap&) = delete;
    Heap& operator=(const Heap&) = delete;

    bool insert(int value);
    bool extractTop(int &value);
    int peek();

    bool isEmpty();
    int size();

    void display();
};

#endif
