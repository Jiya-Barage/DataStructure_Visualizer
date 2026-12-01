#include "../../include/algorithms/Graph.h"
#include <iostream>

using namespace std;

Graph::Graph(int v, bool isDirected)
{
    vertices = (v > MAX_VERTICES) ? MAX_VERTICES : (v < 1 ? 1 : v);
    directed = isDirected;
    edgeCount = 0;
    adj = new EdgeNode*[vertices];
    for (int i = 0; i < vertices; i++)
        adj[i] = nullptr;
}

Graph::~Graph()
{
    for (int i = 0; i < vertices; i++)
    {
        EdgeNode *cur = adj[i];
        while (cur != nullptr)
        {
            EdgeNode *next = cur->next;
            delete cur;
            cur = next;
        }
    }
    delete[] adj;
}

bool Graph::addEdge(int from, int to, int weight)
{
    if (from < 0 || from >= vertices || to < 0 || to >= vertices)
    {
        cout << "Invalid vertex.\n";
        return false;
    }

    adj[from] = new EdgeNode{to, weight, adj[from]};
    if (!directed && from != to)
        adj[to] = new EdgeNode{from, weight, adj[to]};
    edgeCount++;
    return true;
}

void Graph::display()
{
    for (int i = 0; i < vertices; i++)
    {
        cout << i << " -> ";
        for (EdgeNode *cur = adj[i]; cur != nullptr; cur = cur->next)
            cout << cur->to << "(w=" << cur->weight << ") ";
        cout << endl;
    }
}

void Graph::bfs(int start)
{
    if (start < 0 || start >= vertices)
        return;

    bool *visited = new bool[vertices]();
    int *queue = new int[vertices];
    int front = 0, rear = 0;

    visited[start] = true;
    queue[rear++] = start;
    cout << "BFS: ";

    while (front < rear)
    {
        int node = queue[front++];
        cout << node << " ";
        for (EdgeNode *cur = adj[node]; cur != nullptr; cur = cur->next)
        {
            if (!visited[cur->to])
            {
                visited[cur->to] = true;
                queue[rear++] = cur->to;
            }
        }
    }
    cout << endl;

    delete[] visited;
    delete[] queue;
}

void Graph::dfsVisit(int node, bool visited[], bool print)
{
    visited[node] = true;
    if (print)
        cout << node << " ";
    for (EdgeNode *cur = adj[node]; cur != nullptr; cur = cur->next)
        if (!visited[cur->to])
            dfsVisit(cur->to, visited, print);
}

void Graph::dfs(int start)
{
    if (start < 0 || start >= vertices)
        return;

    bool *visited = new bool[vertices]();
    cout << "DFS: ";
    dfsVisit(start, visited, true);
    cout << endl;
    delete[] visited;
}

int Graph::dijkstra(int source, int dist[])
{
    bool *done = new bool[vertices]();
    for (int i = 0; i < vertices; i++)
        dist[i] = INF;
    dist[source] = 0;

    for (int step = 0; step < vertices; step++)
    {
        int u = -1;
        for (int i = 0; i < vertices; i++)
            if (!done[i] && (u == -1 || dist[i] < dist[u]))
                u = i;
        if (u == -1 || dist[u] == INF)
            break;

        done[u] = true;
        for (EdgeNode *cur = adj[u]; cur != nullptr; cur = cur->next)
            if (dist[u] + cur->weight < dist[cur->to])
                dist[cur->to] = dist[u] + cur->weight;
    }

    delete[] done;
    return INF;
}

void Graph::shortestPaths(int source)
{
    if (source < 0 || source >= vertices)
        return;

    int *dist = new int[vertices];
    dijkstra(source, dist);

    cout << "Shortest distances from " << source << ":\n";
    for (int i = 0; i < vertices; i++)
    {
        cout << "  to " << i << ": ";
        if (dist[i] == INF)
            cout << "unreachable\n";
        else
            cout << dist[i] << endl;
    }
    delete[] dist;
}

int Graph::shortestDistance(int source, int target)
{
    if (source < 0 || source >= vertices || target < 0 || target >= vertices)
        return INF;

    int *dist = new int[vertices];
    dijkstra(source, dist);
    int answer = dist[target];
    delete[] dist;
    return answer;
}

static bool cycleVisit(EdgeNode *adj[], int node, int parent, bool directed, bool visited[], bool onStack[])
{
    visited[node] = true;
    onStack[node] = true;
    bool skippedParent = false;

    for (EdgeNode *cur = adj[node]; cur != nullptr; cur = cur->next)
    {
        if (!visited[cur->to])
        {
            if (cycleVisit(adj, cur->to, node, directed, visited, onStack))
                return true;
        }
        else if (directed)
        {
            if (onStack[cur->to])
                return true;
        }
        else if (cur->to == parent && !skippedParent)
        {
            skippedParent = true;      // the edge we came along; a second parallel edge is a cycle
        }
        else
        {
            return true;
        }
    }

    onStack[node] = false;
    return false;
}

bool Graph::hasCycle()
{
    bool *visited = new bool[vertices]();
    bool *onStack = new bool[vertices]();
    bool found = false;

    for (int i = 0; i < vertices && !found; i++)
        if (!visited[i] && cycleVisit(adj, i, -1, directed, visited, onStack))
            found = true;

    delete[] visited;
    delete[] onStack;
    return found;
}

bool Graph::isConnected()
{
    bool *visited = new bool[vertices]();
    dfsVisit(0, visited, false);
    bool all = true;
    for (int i = 0; i < vertices; i++)
        if (!visited[i])
            all = false;
    delete[] visited;
    return all;
}

/* ---------------------------- Minimum spanning trees ---------------------------- */

int Graph::primMST(int start, bool print)
{
    if (directed)
    {
        cout << "Prim's algorithm needs an undirected graph.\n";
        return -1;
    }
    if (start < 0 || start >= vertices)
        start = 0;

    // key[v] = cheapest edge connecting v to the tree built so far; parent[v] = other end of it.
    int *key = new int[vertices];
    int *parent = new int[vertices];
    bool *inTree = new bool[vertices]();
    for (int i = 0; i < vertices; i++)
    {
        key[i] = INF;
        parent[i] = -1;
    }

    int total = 0;
    int added = 0;
    if (print)
        cout << "Prim's MST (start " << start << "):\n";

    for (int pass = -1; pass < vertices; pass++)
    {
        int seed = (pass == -1) ? start : pass;      // first grow from 'start', then pick up any other components
        if (inTree[seed])
            continue;
        key[seed] = 0;

        for (int step = 0; step < vertices; step++)
        {
            int u = -1;
            for (int i = 0; i < vertices; i++)
                if (!inTree[i] && key[i] != INF && (u == -1 || key[i] < key[u]))
                    u = i;
            if (u == -1)
                break;

            inTree[u] = true;
            if (parent[u] != -1)
            {
                total += key[u];
                added++;
                if (print)
                    cout << "  " << parent[u] << " - " << u << "  (w=" << key[u] << ")\n";
            }

            for (EdgeNode *cur = adj[u]; cur != nullptr; cur = cur->next)
            {
                if (!inTree[cur->to] && cur->weight < key[cur->to])
                {
                    key[cur->to] = cur->weight;
                    parent[cur->to] = u;
                }
            }
        }
    }

    if (print)
    {
        cout << "  Total weight: " << total << " (" << added << " edges)";
        if (added != vertices - 1)
            cout << "  [graph is disconnected: this is a spanning forest]";
        cout << endl;
    }

    delete[] key;
    delete[] parent;
    delete[] inTree;
    return total;
}

namespace
{
    struct EdgeRec
    {
        int a;
        int b;
        int w;
    };

    // Merge sort by weight (stable), written by hand to stay in the spirit of the project.
    void sortEdges(EdgeRec edges[], EdgeRec temp[], int lo, int hi)
    {
        if (lo >= hi)
            return;

        int mid = lo + (hi - lo) / 2;
        sortEdges(edges, temp, lo, mid);
        sortEdges(edges, temp, mid + 1, hi);

        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi)
            temp[k++] = (edges[i].w <= edges[j].w) ? edges[i++] : edges[j++];
        while (i <= mid)
            temp[k++] = edges[i++];
        while (j <= hi)
            temp[k++] = edges[j++];
        for (int t = lo; t <= hi; t++)
            edges[t] = temp[t];
    }

    // Disjoint-set union with path compression and union by rank.
    int findRoot(int parent[], int x)
    {
        while (parent[x] != x)
        {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }

    bool unite(int parent[], int rank[], int a, int b)
    {
        int ra = findRoot(parent, a);
        int rb = findRoot(parent, b);
        if (ra == rb)
            return false;               // already connected: this edge would close a cycle

        if (rank[ra] < rank[rb])
        {
            int t = ra;
            ra = rb;
            rb = t;
        }
        parent[rb] = ra;
        if (rank[ra] == rank[rb])
            rank[ra]++;
        return true;
    }
}

int Graph::kruskalMST(bool print)
{
    if (directed)
    {
        cout << "Kruskal's algorithm needs an undirected graph.\n";
        return -1;
    }

    // Collect every undirected edge once (each is stored twice in the adjacency list).
    EdgeRec *edges = new EdgeRec[edgeCount > 0 ? edgeCount : 1];
    EdgeRec *temp = new EdgeRec[edgeCount > 0 ? edgeCount : 1];
    int m = 0;
    for (int u = 0; u < vertices; u++)
        for (EdgeNode *cur = adj[u]; cur != nullptr; cur = cur->next)
            if (u <= cur->to && m < edgeCount)
                edges[m++] = EdgeRec{u, cur->to, cur->weight};

    sortEdges(edges, temp, 0, m - 1);

    int *parent = new int[vertices];
    int *rank = new int[vertices]();
    for (int i = 0; i < vertices; i++)
        parent[i] = i;

    int total = 0, added = 0;
    if (print)
        cout << "Kruskal's MST (edges sorted by weight):\n";

    for (int i = 0; i < m; i++)
    {
        if (unite(parent, rank, edges[i].a, edges[i].b))
        {
            total += edges[i].w;
            added++;
            if (print)
                cout << "  " << edges[i].a << " - " << edges[i].b << "  (w=" << edges[i].w << ")\n";
        }
        else if (print)
        {
            cout << "  skip " << edges[i].a << " - " << edges[i].b << "  (w=" << edges[i].w << ", would form a cycle)\n";
        }
    }

    if (print)
    {
        cout << "  Total weight: " << total << " (" << added << " edges)";
        if (added != vertices - 1)
            cout << "  [graph is disconnected: this is a spanning forest]";
        cout << endl;
    }

    delete[] edges;
    delete[] temp;
    delete[] parent;
    delete[] rank;
    return total;
}
