#include "../../include/structures/BST.h"
#include <iostream>
using namespace std;

BST::BST()
{
    root = nullptr;
}

BST::~BST()
{
    destroy(root);
}

void BST::destroy(Node* node)
{
    if (node == nullptr)
        return;

    destroy(node->left);
    destroy(node->right);
    delete node;
}

BST::Node* BST::createNode(int value)
{
    Node* newNode = new Node;

    newNode->data = value;
    newNode->left = nullptr;
    newNode->right = nullptr;

    return newNode;
}

BST::Node* BST::insert(Node* node, int value)
{
    if (node == nullptr)
    {
        return createNode(value);
    }

    if (value < node->data)
    {
        node->left = insert(node->left, value);
    }
    else if (value > node->data)
    {
        node->right = insert(node->right, value);
    }

    return node;
}

void BST::insert(int value)
{
    root = insert(root, value);
}

bool BST::search(Node* node, int value)
{
    if (node == nullptr)
    {
        return false;
    }

    if (node->data == value)
    {
        return true;
    }

    if (value < node->data)
    {
        return search(node->left, value);
    }

    return search(node->right, value);
}

bool BST::search(int value)
{
    return search(root, value);
}

void BST::inorder(Node* node)
{
    if (node == nullptr)
    {
        return;
    }

    inorder(node->left);
    cout << node->data << " ";
    inorder(node->right);
}

void BST::preorder(Node* node)
{
    if (node == nullptr)
    {
        return;
    }

    cout << node->data << " ";
    preorder(node->left);
    preorder(node->right);
}

void BST::postorder(Node* node)
{
    if (node == nullptr)
    {
        return;
    }

    postorder(node->left);
    postorder(node->right);
    cout << node->data << " ";
}

void BST::inorder()
{
    cout << "Inorder: ";
    inorder(root);
    cout << endl;
}

void BST::preorder()
{
    cout << "Preorder: ";
    preorder(root);
    cout << endl;
}

void BST::postorder()
{
    cout << "Postorder: ";
    postorder(root);
    cout << endl;
}

BST::Node* BST::minNode(Node* node)
{
    while (node->left != nullptr)
        node = node->left;
    return node;
}

BST::Node* BST::remove(Node* node, int value, bool& removed)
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

        if (node->left == nullptr)           // zero or one child (right)
        {
            Node* child = node->right;
            delete node;
            return child;
        }
        if (node->right == nullptr)          // one child (left)
        {
            Node* child = node->left;
            delete node;
            return child;
        }

        // Two children: copy the inorder successor, then delete that node instead.
        Node* successor = minNode(node->right);
        node->data = successor->data;
        bool ignored = false;
        node->right = remove(node->right, successor->data, ignored);
    }

    return node;
}

bool BST::remove(int value)
{
    bool removed = false;
    root = remove(root, value, removed);
    return removed;
}

int BST::height(Node* node)
{
    if (node == nullptr)
        return 0;

    int l = height(node->left);
    int r = height(node->right);
    return 1 + (l > r ? l : r);
}

int BST::height() { return height(root); }

int BST::countNodes(Node* node)
{
    if (node == nullptr)
        return 0;

    return 1 + countNodes(node->left) + countNodes(node->right);
}

int BST::size() { return countNodes(root); }

void BST::fill(Node* node, int out[], int& pos, int limit)
{
    if (node == nullptr || pos >= limit)
        return;

    fill(node->left, out, pos, limit);
    if (pos < limit)
        out[pos++] = node->data;
    fill(node->right, out, pos, limit);
}

int BST::toSortedArray(int out[], int limit)
{
    int pos = 0;
    fill(root, out, pos, limit);
    return pos;
}
