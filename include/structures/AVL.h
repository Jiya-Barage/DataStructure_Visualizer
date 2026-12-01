#ifndef AVL_H
#define AVL_H

// Self-balancing binary search tree (|balance factor| <= 1 at every node).
class AVL
{
private:
    struct Node
    {
        int data;
        int height;
        Node* left;
        Node* right;
    };

    Node* root;

    Node* createNode(int value);

    int height(Node* node);
    int getBalance(Node* node);
    void updateHeight(Node* node);
    Node* rebalance(Node* node);

    Node* rightRotate(Node* node);
    Node* leftRotate(Node* node);

    Node* insert(Node* node, int value);
    Node* remove(Node* node, int value, bool& removed);
    Node* minNode(Node* node);
    bool search(Node* node, int value);
    int countNodes(Node* node);
    bool balanced(Node* node);
    void fill(Node* node, int out[], int& pos, int limit);
    void destroy(Node* node);

    void inorder(Node* node);
    void preorder(Node* node);
    void postorder(Node* node);

public:
    AVL();
    ~AVL();
    AVL(const AVL&) = delete;
    AVL& operator=(const AVL&) = delete;

    void insert(int value);
    bool remove(int value);
    bool search(int value);

    int height();
    int size();
    bool isBalanced();         // verifies the AVL property on every node
    int toSortedArray(int out[], int limit);

    void inorder();
    void preorder();
    void postorder();
};

#endif
