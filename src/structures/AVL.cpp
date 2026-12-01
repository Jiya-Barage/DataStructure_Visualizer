#include "../../include/structures/AVL.h"
#include <iostream>
using namespace std;

AVL::AVL()
{
    root = nullptr;
}

AVL::~AVL()
{
    destroy(root);
}

void AVL::destroy(Node* node)
{
    if (node == nullptr)
        return;

    destroy(node->left);
    destroy(node->right);
    delete node;
}

AVL::Node* AVL::createNode(int value)
{
    Node* newNode = new Node;

    newNode->data = value;
    newNode->height = 1;
    newNode->left = nullptr;
    newNode->right = nullptr;

    return newNode;
}

int AVL::height(Node* node)
{
    if (node == nullptr)
        return 0;

    return node->height;
}

int AVL::getBalance(Node* node)
{
    if (node == nullptr)
        return 0;

    return height(node->left) - height(node->right);
}

AVL::Node* AVL::rightRotate(Node* node)
{
    Node* leftChild = node->left;
    Node* temp = leftChild->right;

    leftChild->right = node;
    node->left = temp;

    node->height = 1 +
        max(height(node->left), height(node->right));

    leftChild->height = 1 +
        max(height(leftChild->left), height(leftChild->right));

    return leftChild;
}

AVL::Node* AVL::leftRotate(Node* node)
{
    Node* rightChild = node->right;
    Node* temp = rightChild->left;

    rightChild->left = node;
    node->right = temp;

    node->height = 1 +
        max(height(node->left), height(node->right));

    rightChild->height = 1 +
        max(height(rightChild->left), height(rightChild->right));

    return rightChild;
}

void AVL::updateHeight(Node* node)
{
    node->height = 1 + max(height(node->left), height(node->right));
}

// Restores the AVL property at one node using the four classic rotation cases.
AVL::Node* AVL::rebalance(Node* node)
{
    updateHeight(node);
    int balance = getBalance(node);

    if (balance > 1)
    {
        if (getBalance(node->left) < 0)              // Left-Right
            node->left = leftRotate(node->left);
        return rightRotate(node);                    // Left-Left
    }

    if (balance < -1)
    {
        if (getBalance(node->right) > 0)             // Right-Left
            node->right = rightRotate(node->right);
        return leftRotate(node);                     // Right-Right
    }

    return node;
}

AVL::Node* AVL::insert(Node* node, int value)
{
    if (node == nullptr)
        return createNode(value);

    if (value < node->data)
        node->left = insert(node->left, value);
    else if (value > node->data)
        node->right = insert(node->right, value);
    else
        return node;                                 // duplicates are ignored

    return rebalance(node);
}

void AVL::insert(int value)
{
    root = insert(root, value);
}

bool AVL::search(Node* node, int value)
{
    if (node == nullptr)
        return false;

    if (node->data == value)
        return true;

    if (value < node->data)
        return search(node->left, value);

    return search(node->right, value);
}

bool AVL::search(int value)
{
    return search(root, value);
}

void AVL::inorder(Node* node)
{
    if (node == nullptr)
        return;

    inorder(node->left);
    cout << node->data << " ";
    inorder(node->right);
}

void AVL::preorder(Node* node)
{
    if (node == nullptr)
        return;

    cout << node->data << " ";
    preorder(node->left);
    preorder(node->right);
}

void AVL::inorder()
{
    cout << "Inorder: ";
    inorder(root);
    cout << endl;
}

void AVL::preorder()
{
    cout << "Preorder: ";
    preorder(root);
    cout << endl;
}

void AVL::postorder(Node* node)
{
    if (node == nullptr)
        return;

    postorder(node->left);
    postorder(node->right);
    cout << node->data << " ";
}

void AVL::postorder()
{
    cout << "Postorder: ";
    postorder(root);
    cout << endl;
}

AVL::Node* AVL::minNode(Node* node)
{
    while (node->left != nullptr)
        node = node->left;
    return node;
}

AVL::Node* AVL::remove(Node* node, int value, bool& removed)
{
    if (node == nullptr)
        return nullptr;

    if (value < node->data)
    {
        node->left = remove(node->left, value, removed);
    }
    else if (value > node->data)
    {
        node->right = remove(node->right, value, removed);
    }
    else
    {
        removed = true;

        if (node->left == nullptr)
        {
            Node* child = node->right;
            delete node;
            return child;
        }
        if (node->right == nullptr)
        {
            Node* child = node->left;
            delete node;
            return child;
        }

        Node* successor = minNode(node->right);
        node->data = successor->data;
        bool ignored = false;
        node->right = remove(node->right, successor->data, ignored);
    }

    return rebalance(node);
}

bool AVL::remove(int value)
{
    bool removed = false;
    root = remove(root, value, removed);
    return removed;
}

int AVL::height() { return height(root); }

int AVL::countNodes(Node* node)
{
    if (node == nullptr)
        return 0;

    return 1 + countNodes(node->left) + countNodes(node->right);
}

int AVL::size() { return countNodes(root); }

bool AVL::balanced(Node* node)
{
    if (node == nullptr)
        return true;

    int diff = height(node->left) - height(node->right);
    if (diff < -1 || diff > 1)
        return false;
    // also checks that the stored heights are correct
    if (node->height != 1 + max(height(node->left), height(node->right)))
        return false;

    return balanced(node->left) && balanced(node->right);
}

bool AVL::isBalanced() { return balanced(root); }

void AVL::fill(Node* node, int out[], int& pos, int limit)
{
    if (node == nullptr || pos >= limit)
        return;

    fill(node->left, out, pos, limit);
    if (pos < limit)
        out[pos++] = node->data;
    fill(node->right, out, pos, limit);
}

int AVL::toSortedArray(int out[], int limit)
{
    int pos = 0;
    fill(root, out, pos, limit);
    return pos;
}
