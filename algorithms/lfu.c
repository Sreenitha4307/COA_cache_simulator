#include <stdio.h>

int main() {
    int pages[100], frames[20], frequency[20], arrival[20];
    int n, capacity;
    int hits = 0, misses = 0;
    int time = 0;

    printf("Enter number of page references: ");
    scanf("%d", &n);

    if (n <= 0 || n > 100) {
        printf("Invalid number of references!\n");
        return 1;
    }

    printf("Enter page reference sequence:\n");

    for (int i = 0; i < n; i++) {
        scanf("%d", &pages[i]);
    }

    printf("Enter cache size: ");
    scanf("%d", &capacity);

    if (capacity <= 0 || capacity > 20) {
        printf("Invalid cache size!\n");
        return 1;
    }

    for (int i = 0; i < capacity; i++) {
        frames[i] = -1;
        frequency[i] = 0;
        arrival[i] = 0;
    }

    printf("\nLFU Cache Simulation\n");

    for (int i = 0; i < n; i++) {
        int found = -1;

        for (int j = 0; j < capacity; j++) {
            if (frames[j] == pages[i]) {
                found = j;
                break;
            }
        }

        time++;

        if (found != -1) {
            hits++;
            frequency[found]++;
            printf("%d -> HIT\n", pages[i]);
        }
        else {
            misses++;

            int replace = -1;

            for (int j = 0; j < capacity; j++) {
                if (frames[j] == -1) {
                    replace = j;
                    break;
                }
            }

            if (replace == -1) {
                replace = 0;

                for (int j = 1; j < capacity; j++) {
                    if (frequency[j] < frequency[replace] ||
                       (frequency[j] == frequency[replace] &&
                        arrival[j] < arrival[replace])) {
                        replace = j;
                    }
                }
            }

            frames[replace] = pages[i];
            frequency[replace] = 1;
            arrival[replace] = time;

            printf("%d -> MISS\n", pages[i]);
        }
    }

    printf("\nTotal Hits: %d\n", hits);
    printf("Total Misses: %d\n", misses);

    printf("Hit Ratio: %.3f\n", (float)hits / n);
    printf("Miss Ratio: %.3f\n", (float)misses / n);

    return 0;
}