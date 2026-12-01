#include "../../include/structures/HashTable.h"
#include <iostream>

using namespace std;

HashTable::HashTable(int initialBuckets)
{
    buckets = initialBuckets < 1 ? 1 : initialBuckets;
    count = 0;
    table = new HashNode*[buckets];
    for (int i = 0; i < buckets; i++)
        table[i] = nullptr;
}

HashTable::~HashTable()
{
    for (int i = 0; i < buckets; i++)
    {
        HashNode *current = table[i];
        while (current != nullptr)
        {
            HashNode *next = current->next;
            delete current;
            current = next;
        }
    }
    delete[] table;
}

int HashTable::hashFunction(int key, int bucketCount)
{
    long long h = (long long)key % bucketCount;   // long long: safe for INT_MIN
    return (int)(h < 0 ? h + bucketCount : h);
}

void HashTable::rehash()
{
    int newBuckets = buckets * 2 + 1;
    HashNode **bigger = new HashNode*[newBuckets];
    for (int i = 0; i < newBuckets; i++)
        bigger[i] = nullptr;

    // Move every existing node (no reallocation) into its new bucket.
    for (int i = 0; i < buckets; i++)
    {
        HashNode *cur = table[i];
        while (cur != nullptr)
        {
            HashNode *next = cur->next;
            int index = hashFunction(cur->key, newBuckets);
            cur->next = bigger[index];
            bigger[index] = cur;
            cur = next;
        }
    }

    delete[] table;
    table = bigger;
    buckets = newBuckets;
}

void HashTable::put(int key, int value)
{
    int index = hashFunction(key, buckets);

    for (HashNode *cur = table[index]; cur != nullptr; cur = cur->next)
    {
        if (cur->key == key)
        {
            cur->value = value;
            return;
        }
    }

    table[index] = new HashNode{key, value, table[index]};
    count++;

    if (loadFactor() > 0.75)
        rehash();
}

bool HashTable::get(int key, int &value)
{
    for (HashNode *cur = table[hashFunction(key, buckets)]; cur != nullptr; cur = cur->next)
    {
        if (cur->key == key)
        {
            value = cur->value;
            return true;
        }
    }
    return false;
}

bool HashTable::remove(int key)
{
    int index = hashFunction(key, buckets);
    HashNode *prev = nullptr;
    HashNode *cur = table[index];

    while (cur != nullptr)
    {
        if (cur->key == key)
        {
            if (prev == nullptr)
                table[index] = cur->next;
            else
                prev->next = cur->next;
            delete cur;
            count--;
            return true;
        }
        prev = cur;
        cur = cur->next;
    }
    return false;
}

int HashTable::size() { return count; }
int HashTable::bucketCount() { return buckets; }

double HashTable::loadFactor()
{
    return (double)count / buckets;
}

void HashTable::display()
{
    for (int i = 0; i < buckets; i++)
    {
        cout << "[" << i << "] ";
        for (HashNode *cur = table[i]; cur != nullptr; cur = cur->next)
            cout << "(" << cur->key << ":" << cur->value << ") -> ";
        cout << "NULL\n";
    }
    cout << "Load factor: " << loadFactor() << " (" << buckets << " buckets)" << endl;
}
