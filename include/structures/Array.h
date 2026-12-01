#ifndef ARRAY_H
#define ARRAY_H

// Dynamic array: capacity doubles automatically when it fills up.
class ArrayDS
{
private:
    int* arr;
    int capacity;
    int size;

    void grow();

public:
    explicit ArrayDS(int initialCapacity = 8);
    ~ArrayDS();
    ArrayDS(const ArrayDS&) = delete;
    ArrayDS& operator=(const ArrayDS&) = delete;

    bool insert(int value, int position);
    bool remove(int position);
    int search(int value);
    int getElement(int position);
    void display();
    int getSize();
    int getCapacity();
};

#endif
