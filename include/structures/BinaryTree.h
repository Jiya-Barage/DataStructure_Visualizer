#ifndef BINARY_TREE_H
#define BINARY_TREE_H

// General binary tree filled level by level (always the first free slot, so it stays complete).
class BinaryTree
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
    void inorder(Node* node);
    void preorder(Node* node);
    void postorder(Node* node);
    bool search(Node* node, int value);
    int height(Node* node);
    int countNodes(Node* node);
    void destroy(Node* node);

public:
    BinaryTree();
    ~BinaryTree();
    BinaryTree(const BinaryTree&) = delete;
    BinaryTree& operator=(const BinaryTree&) = delete;

    void insert(int value);
    void inorder();
    void preorder();
    void postorder();
    void levelorder();
    bool search(int value);
    int height();
    int size();
};

#endif
