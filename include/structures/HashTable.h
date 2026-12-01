#ifndef HASHTABLE_H
#define HASHTABLE_H

// Hash table using separate chaining with hand-written linked-list buckets.
// The bucket array doubles (and every key is rehashed) when the load factor passes 0.75.
struct HashNode
{
    int key;
    int value;
    HashNode *next;
};

class HashTable
{
private:
    HashNode **table;
    int buckets;
    int count;

    int hashFunction(int key, int bucketCount);
    void rehash();

public:
    explicit HashTable(int initialBuckets = 11);
    ~HashTable();
    HashTable(const HashTable&) = delete;
    HashTable& operator=(const HashTable&) = delete;

    void put(int key, int value);      // inserts or updates
    bool get(int key, int &value);
    bool remove(int key);

    int size();
    int bucketCount();
    double loadFactor();
    void display();
};

#endif
