// Unit and property tests for the whole toolkit.
// Build and run with:  make test
#include "../include/structures/Array.h"
#include "../include/structures/LinkedList.h"
#include "../include/structures/Stack.h"
#include "../include/structures/Queue.h"
#include "../include/structures/CircularQueue.h"
#include "../include/structures/Deque.h"
#include "../include/structures/BinaryTree.h"
#include "../include/structures/BST.h"
#include "../include/structures/AVL.h"
#include "../include/structures/Heap.h"
#include "../include/structures/HashTable.h"
#include "../include/algorithms/Sorting.h"
#include "../include/algorithms/Searching.h"
#include "../include/algorithms/Graph.h"
#include <algorithm>
#include <iostream>
#include <sstream>
#include <vector>
using namespace std;

static int failures = 0;
static int checks = 0;
#define CHECK(cond) do { checks++; if (!(cond)) { cout << "FAIL line " << __LINE__ << ": " #cond "\n"; failures++; } } while (0)

// Small deterministic generator so failures are reproducible.
static unsigned long long rngState = 12345;
static int rnd(int bound)
{
    rngState = rngState * 6364136223846793005ULL + 1442695040888963407ULL;
    return (int)((rngState >> 33) % (unsigned)bound);
}

// Silence the "underflow" messages the structures print on purpose.
struct Quiet
{
    streambuf* old;
    ostringstream sink;
    Quiet() { old = cout.rdbuf(sink.rdbuf()); }
    ~Quiet() { cout.rdbuf(old); }
};

static void testArray()
{
    ArrayDS a(2);
    for (int i = 0; i < 50; i++) CHECK(a.insert(i, i));
    CHECK(a.getSize() == 50 && a.getCapacity() >= 50);       // grew past its first capacity
    CHECK(a.insert(-1, 0) && a.getElement(0) == -1 && a.getElement(1) == 0);
    CHECK(a.remove(0) && a.getElement(0) == 0);
    CHECK(a.search(49) == 49 && a.search(1000) == -1);
    { Quiet q; CHECK(!a.insert(1, 999)); CHECK(!a.remove(-3)); }
}

static void testLinkedList()
{
    LinkedList l;
    l.insertEnd(2); l.insertEnd(3); l.insertBeginning(1);
    CHECK(l.size() == 3 && l.search(3) == 2 && l.search(9) == -1);
    l.remove(2);
    int v;
    CHECK(l.size() == 2 && l.getElement(1, v) && v == 3);
    l.remove(42);                                            // absent: no change
    CHECK(l.size() == 2);
}

static void testStackQueue()
{
    Stack s(1);
    Quiet q;
    CHECK(!s.pop() && s.peek() == -1);
    for (int i = 0; i < 1000; i++) s.push(i);                // far beyond the old 100 limit
    CHECK(s.size() == 1000 && s.peek() == 999 && s.getElement(0) == 0);
    for (int i = 999; i >= 0; i--) { CHECK(s.peek() == i); s.pop(); }
    CHECK(s.isEmpty());

    Queue qu(2);
    CHECK(!qu.dequeue());
    for (int round = 0; round < 3; round++)                  // wrap-around and growth
    {
        for (int i = 0; i < 40; i++) qu.enqueue(i + round * 100);
        for (int i = 0; i < 40; i++) { CHECK(qu.peek() == i + round * 100); qu.dequeue(); }
    }
    CHECK(qu.isEmpty());
    qu.enqueue(1); qu.enqueue(2);
    CHECK(qu.getElement(0) == 1 && qu.getElement(1) == 2 && qu.getElement(2) == -1);

    CircularQueue cq(3);
    CHECK(cq.enqueue(1) && cq.enqueue(2) && cq.enqueue(3) && cq.isFull() && !cq.enqueue(4));
    CHECK(cq.dequeue() && cq.enqueue(4) && cq.peek() == 2 && cq.size() == 3);
    while (!cq.isEmpty()) cq.dequeue();
    CHECK(!cq.dequeue());

    Deque d(4);
    CHECK(d.insertFront(2) && d.insertFront(1) && d.insertRear(3) && d.insertRear(4));
    CHECK(d.isFull() && !d.insertRear(5));
    CHECK(d.getFront() == 1 && d.getRear() == 4);
    CHECK(d.deleteFront() && d.deleteRear() && d.getFront() == 2 && d.getRear() == 3 && d.size() == 2);
    d.deleteFront(); d.deleteRear();
    CHECK(d.isEmpty() && !d.deleteFront() && d.getFront() == -1);
}

static void testBinaryTree()
{
    BinaryTree t;
    for (int i = 1; i <= 15; i++) t.insert(i);
    CHECK(t.size() == 15);
    CHECK(t.height() == 4);                                  // 15 nodes level by level = perfect tree of height 4
    CHECK(t.search(15) && !t.search(16));
    BinaryTree one; one.insert(7);
    CHECK(one.height() == 1);
}

static void testBST()
{
    BST t;
    int values[] = {50, 30, 70, 20, 40, 60, 80, 30};         // 30 repeated: duplicates ignored
    for (int v : values) t.insert(v);
    CHECK(t.size() == 7 && t.search(60) && !t.search(65));
    int out[32];
    int n = t.toSortedArray(out, 32);
    CHECK(n == 7 && is_sorted(out, out + n));

    CHECK(t.remove(20));                                     // leaf
    CHECK(t.remove(30));                                     // one child
    CHECK(t.remove(50));                                     // two children (the root)
    CHECK(!t.remove(999));
    n = t.toSortedArray(out, 32);
    CHECK(n == 4 && out[0] == 40 && out[1] == 60 && out[2] == 70 && out[3] == 80);

    BST chain;                                               // sorted input: degenerate chain
    for (int i = 1; i <= 100; i++) chain.insert(i);
    CHECK(chain.height() == 100);

    BST random;                                              // random inserts/deletes versus std::vector
    vector<int> ref;
    for (int i = 0; i < 400; i++)
    {
        int v = rnd(100);
        if (rnd(3) == 0)
        {
            bool had = find(ref.begin(), ref.end(), v) != ref.end();
            CHECK(random.remove(v) == had);
            if (had) ref.erase(find(ref.begin(), ref.end(), v));
        }
        else if (find(ref.begin(), ref.end(), v) == ref.end())
        {
            random.insert(v);
            ref.push_back(v);
        }
    }
    sort(ref.begin(), ref.end());
    int big[200];
    n = random.toSortedArray(big, 200);
    CHECK(n == (int)ref.size() && equal(ref.begin(), ref.end(), big));
}

static void testAVL()
{
    AVL t;
    for (int i = 1; i <= 1023; i++) t.insert(i);             // sorted input would make a BST a 1023-long chain
    CHECK(t.isBalanced() && t.size() == 1023);
    CHECK(t.height() <= 11);                                 // a perfectly balanced tree needs 10; AVL allows ~1.44 log n

    AVL rl;                                                  // exercises Right-Left, Left-Right cases
    int pattern[] = {10, 30, 20, 5, 1, 3, 2, 50, 40, 45};
    for (int v : pattern) { rl.insert(v); CHECK(rl.isBalanced()); }

    AVL mix;
    vector<int> ref;
    for (int i = 0; i < 600; i++)
    {
        int v = rnd(150);
        bool had = find(ref.begin(), ref.end(), v) != ref.end();
        if (rnd(3) == 0)
        {
            CHECK(mix.remove(v) == had);
            if (had) ref.erase(find(ref.begin(), ref.end(), v));
        }
        else if (!had)
        {
            mix.insert(v);
            ref.push_back(v);
        }
        CHECK(mix.isBalanced());
    }
    sort(ref.begin(), ref.end());
    int out[200];
    int n = mix.toSortedArray(out, 200);
    CHECK(n == (int)ref.size() && equal(ref.begin(), ref.end(), out));
}

static void testHeapHash()
{
    Heap mx(true), mn(false);
    int vals[] = {5, 3, 17, 10, 84, 19, 6, 22, 9};
    for (int v : vals) { mx.insert(v); mn.insert(v); }
    for (int i = 0; i < 500; i++) { mx.insert(rnd(1000)); mn.insert(rnd(1000)); }   // forces growth
    int out, prev = 1 << 30;
    int n = 0;
    while (mx.extractTop(out)) { CHECK(out <= prev); prev = out; n++; }
    CHECK(n == 509);
    prev = -(1 << 30);
    while (mn.extractTop(out)) { CHECK(out >= prev); prev = out; }
    { Quiet q; CHECK(!mx.extractTop(out)); }

    HashTable ht(3);
    for (int k = 0; k < 500; k++) ht.put(k, k * 10);
    ht.put(7, 999);
    CHECK(ht.size() == 500);
    CHECK(ht.loadFactor() <= 0.75 && ht.bucketCount() > 3);  // rehashed as it grew
    CHECK(ht.get(7, out) && out == 999);
    for (int k = 0; k < 500; k++) if (k != 7) { CHECK(ht.get(k, out) && out == k * 10); }
    CHECK(ht.remove(7) && !ht.get(7, out) && ht.size() == 499);
    CHECK(!ht.remove(1000));
    ht.put(-5, 1);
    CHECK(ht.get(-5, out) && out == 1);
    ht.put(-2147483647 - 1, 2);                              // INT_MIN must not overflow the hash
    CHECK(ht.get(-2147483647 - 1, out) && out == 2);
}

static void testSortSearch()
{
    for (int trial = 0; trial < 60; trial++)
    {
        int n = rnd(60);
        vector<int> base(n);
        for (int& x : base) x = rnd(40) - 20;                // duplicates and negatives
        vector<int> expected = base;
        sort(expected.begin(), expected.end());

        for (int algo = 0; algo < 6; algo++)
        {
            vector<int> a = base;
            int* p = a.data();
            if (algo == 0) Sorting::bubbleSort(p, n);
            if (algo == 1) Sorting::selectionSort(p, n);
            if (algo == 2) Sorting::insertionSort(p, n);
            if (algo == 3) Sorting::mergeSort(p, 0, n - 1);
            if (algo == 4) Sorting::quickSort(p, 0, n - 1);
            if (algo == 5) Sorting::heapSort(p, n);
            CHECK(a == expected);
        }

        if (n > 0)
        {
            int key = expected[rnd(n)];
            int idx = Searching::binarySearch(expected.data(), n, key);
            CHECK(idx >= 0 && expected[idx] == key);
            idx = Searching::linearSearch(base.data(), n, key);
            CHECK(idx >= 0 && base[idx] == key);
            CHECK(Searching::binarySearch(expected.data(), n, 999) == -1);
            CHECK(Searching::linearSearch(base.data(), n, 999) == -1);
        }
    }
}

static void testGraph()
{
    Quiet quiet;
    Graph g(5);
    g.addEdge(0, 1, 4); g.addEdge(0, 2, 1); g.addEdge(2, 1, 2); g.addEdge(1, 3, 1);
    CHECK(g.hasCycle());
    CHECK(g.shortestDistance(0, 3) == 4);                    // 0-2-1-3
    CHECK(g.shortestDistance(0, 4) == Graph::INF);
    CHECK(!g.isConnected());

    Graph tree(4);
    tree.addEdge(0, 1); tree.addEdge(1, 2); tree.addEdge(1, 3);
    CHECK(!tree.hasCycle() && tree.isConnected());

    Graph parallel(2);                                       // two parallel edges form a cycle
    parallel.addEdge(0, 1); parallel.addEdge(0, 1);
    CHECK(parallel.hasCycle());

    Graph dag(3, true);
    dag.addEdge(0, 1); dag.addEdge(1, 2); dag.addEdge(0, 2);
    CHECK(!dag.hasCycle());
    dag.addEdge(2, 0);
    CHECK(dag.hasCycle());
    CHECK(dag.primMST() == -1 && dag.kruskalMST() == -1);    // MST is undefined on directed graphs

    // Classic textbook graph: MST weight is 37.
    Graph t(9);
    int e[][3] = {{0,1,4},{0,7,8},{1,2,8},{1,7,11},{2,3,7},{2,8,2},{2,5,4},{3,4,9},{3,5,14},{4,5,10},{5,6,2},{6,7,1},{6,8,6},{7,8,7}};
    for (auto& x : e) t.addEdge(x[0], x[1], x[2]);
    CHECK(t.primMST(0) == 37);
    CHECK(t.primMST(5) == 37);                               // any start vertex gives the same weight
    CHECK(t.kruskalMST() == 37);

    // Random graphs, including disconnected ones: both algorithms must agree.
    for (int trial = 0; trial < 200; trial++)
    {
        int n = 2 + rnd(12);
        Graph r(n);
        int m = rnd(n * 3);
        for (int i = 0; i < m; i++) r.addEdge(rnd(n), rnd(n), 1 + rnd(9));
        int p = r.primMST(rnd(n), false);
        int k = r.kruskalMST(false);
        CHECK(p == k);
    }
}

int main()
{
    {
        Quiet q;   // the structures print "underflow" style messages on purpose; hide them
        testArray();
        testLinkedList();
        testStackQueue();
        testBinaryTree();
        testBST();
        testAVL();
        testHeapHash();
        testSortSearch();
        testGraph();
    }

    cout << checks << " checks, " << failures << " failed.\n";
    cout << (failures ? "TESTS FAILED\n" : "ALL TESTS PASSED\n");
    return failures ? 1 : 0;
}
