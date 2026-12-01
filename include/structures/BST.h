#ifndef BST_H
#define BST_H

class BST
{
private:
    struct Node
    {
        int data;
        Node* left;
        Node* right;
    };

    Node* root;

    Node* createNode(int value);
    Node* insert(Node* node, int value);
    Node* remove(Node* node, int value, bool& removed);
    Node* minNode(Node* node);
    bool search(Node* node, int value);
    int height(Node* node);
    int countNodes(Node* node);
    void fill(Node* node, int out[], int& pos, int limit);
    void destroy(Node* node);

    void inorder(Node* node);
    void preorder(Node* node);
    void postorder(Node* node);

public:
    BST();
    ~BST();
    BST(const BST&) = delete;
    BST& operator=(const BST&) = delete;

    void insert(int value);
    bool remove(int value);
    bool search(int value);

    int height();              // number of nodes on the longest root-to-leaf path
    int size();
    int toSortedArray(int out[], int limit);   // inorder copy, returns how many were written

    void inorder();
    void preorder();
    void postorder();
};

#endif
