#include <stdio.h>

int main() {
    int pages[100], frames[20];
    int n, capacity;
    int hits = 0, misses = 0;
    int pointer = 0;

    printf("Enter number of page references: ");
    scanf("%d", &n);

    printf("Enter page reference sequence:\n");

    for (int i = 0; i < n; i++) {
        scanf("%d", &pages[i]);
    }

    printf("Enter cache size: ");
    scanf("%d", &capacity);

    for (int i = 0; i < capacity; i++) {
        frames[i] = -1;
    }

    printf("\nFIFO Cache Simulation\n");

    for (int i = 0; i < n; i++) {
        int found = 0;

        for (int j = 0; j < capacity; j++) {
            if (frames[j] == pages[i]) {
                found = 1;
                break;
            }
        }

        if (found) {
            hits++;
            printf("%d -> HIT\n", pages[i]);
        } else {
            frames[pointer] = pages[i];
            pointer = (pointer + 1) % capacity;
            misses++;

            printf("%d -> MISS\n", pages[i]);
        }
    }

    printf("\nTotal Hits: %d", hits);
    printf("\nTotal Misses: %d", misses);

    printf("\nHit Ratio: %.2f", (float)hits / n);
    printf("\nMiss Ratio: %.2f\n", (float)misses / n);

    return 0;
}