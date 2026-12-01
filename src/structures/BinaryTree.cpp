#include "../../include/structures/BinaryTree.h"
#include <iostream>
using namespace std;

BinaryTree::BinaryTree()
{
    root = nullptr;
}

BinaryTree::Node* BinaryTree::createNode(int value)
{
    Node* newNode = new Node;

    newNode->data = value;
    newNode->left = nullptr;
    newNode->right = nullptr;

    return newNode;
}

BinaryTree::~BinaryTree()
{
    destroy(root);
}

void BinaryTree::destroy(Node* node)
{
    if (node == nullptr)
        return;

    destroy(node->left);
    destroy(node->right);
    delete node;
}

// Level-order insertion: walk the tree breadth-first and attach the new node
// to the first node that has a free child slot.
void BinaryTree::insert(int value)
{
    Node* newNode = createNode(value);

    if (root == nullptr)
    {
        root = newNode;
        return;
    }

    int capacity = 16, head = 0, tail = 0;
    Node** queue = new Node*[capacity];
    queue[tail++] = root;

    while (head < tail)
    {
        Node* current = queue[head++];

        if (current->left == nullptr)
        {
            current->left = newNode;
            break;
        }
        if (current->right == nullptr)
        {
            current->right = newNode;
            break;
        }

        if (tail + 2 > capacity)
        {
            Node** bigger = new Node*[capacity * 2];
            for (int i = head; i < tail; i++)
                bigger[i] = queue[i];
            delete[] queue;
            queue = bigger;
            capacity *= 2;
        }
        queue[tail++] = current->left;
        queue[tail++] = current->right;
    }

    delete[] queue;
}

void BinaryTree::levelorder()
{
    cout << "Levelorder: ";
    if (root != nullptr)
    {
        int capacity = 16, head = 0, tail = 0;
        Node** queue = new Node*[capacity];
        queue[tail++] = root;

        while (head < tail)
        {
            Node* current = queue[head++];
            cout << current->data << " ";

            if (tail + 2 > capacity)
            {
                Node** bigger = new Node*[capacity * 2];
                for (int i = head; i < tail; i++)
                    bigger[i] = queue[i];
                delete[] queue;
                queue = bigger;
                capacity *= 2;
            }
            if (current->left != nullptr)
                queue[tail++] = current->left;
            if (current->right != nullptr)
                queue[tail++] = current->right;
        }
        delete[] queue;
    }
    cout << endl;
}

int BinaryTree::height(Node* node)
{
    if (node == nullptr)
        return 0;

    int l = height(node->left);
    int r = height(node->right);
    return 1 + (l > r ? l : r);
}

int BinaryTree::height() { return height(root); }

int BinaryTree::countNodes(Node* node)
{
    if (node == nullptr)
        return 0;

    return 1 + countNodes(node->left) + countNodes(node->right);
}

int BinaryTree::size() { return countNodes(root); }

void BinaryTree::inorder(Node* node)
{
    if (node == nullptr)
        return;

    inorder(node->left);
    cout << node->data << " ";
    inorder(node->right);
}

void BinaryTree::preorder(Node* node)
{
    if (node == nullptr)
        return;

    cout << node->data << " ";
    preorder(node->left);
    preorder(node->right);
}

void BinaryTree::postorder(Node* node)
{
    if (node == nullptr)
        return;

    postorder(node->left);
    postorder(node->right);
    cout << node->data << " ";
}

bool BinaryTree::search(Node* node, int value)
{
    if (node == nullptr)
        return false;

    if (node->data == value)
        return true;

    return search(node->left, value) ||
           search(node->right, value);
}

void BinaryTree::inorder()
{
    cout << "Inorder: ";
    inorder(root);
    cout << endl;
}

void BinaryTree::preorder()
{
    cout << "Preorder: ";
    preorder(root);
    cout << endl;
}

void BinaryTree::postorder()
{
    cout << "Postorder: ";
    postorder(root);
    cout << endl;
}

bool BinaryTree::search(int value)
{
    return search(root, value);
}