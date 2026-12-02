# ECR-RS notes

Checkpoint for Phase 1, step 1.1. The items are not in the app yet. Copying them into `backend/app/services/scoring/instruments/ecr_rs.json` waits on the usage decision below.

## Source

Fraley, R. C., Heffernan, M. E., Vicary, A. M., and Brumbaugh, C. C. (2011). The Experiences in Close Relationships, Relationship Structures questionnaire: A method for assessing attachment orientations across relationships. Psychological Assessment, 23(3), 615-625.

Item text and scoring, as published by the lab:

https://labs.psychology.illinois.edu/~rcfraley/measures/relstructures.htm

The same 9 statements are asked once per relationship. Answers are 1 (strongly disagree) to 7 (strongly agree).

1. It helps to turn to this person in times of need.
2. I usually discuss my problems and concerns with this person.
3. I talk things over with this person.
4. I find it easy to depend on this person.
5. I don't feel comfortable opening up to this person.
6. I prefer not to show this person how I feel deep down.
7. I often worry that this person doesn't really care for me.
8. I'm afraid that this person may abandon me.
9. I worry that this person won't care about me as much as I care about him or her.

## Scoring

From the lab page. Compute both scores separately for each relationship.

Avoidance is the average of items 1 through 6, after reverse keying items 1, 2, 3, and 4. On a 1 to 7 scale, reverse keying means `8 - answer`, so a 1 becomes a 7 and a 7 becomes a 1.

Anxiety is the average of items 7, 8, and 9. Those three are not reverse keyed.

Each score lands between 1 and 7. The lab does not publish a cutoff. Phase 1 uses 4 as a soft midpoint and says so in the UI when a score sits near it.

## How Bondwise maps the targets

The validated targets are mother, father, romantic partner, and best friend. Bondwise asks about four areas, and only the instruction changes. The nine sentences stay word for word.

| Area | Instruction we will show | Label in the UI |
|---|---|---|
| Partner | The lab's partner instruction: a dating or marital partner, or a former partner if there is no current one. | Partner |
| Close friend | The lab's best friend instruction. | Close friend |
| Family | The person picks one family member. The parent instruction is adapted to "this family member." | Family |
| Work | An adaptation aimed at "a coworker or manager I work closely with." This target is not part of the validated scale. | Work, marked experimental |

## Usage terms

The lab page was not reloaded in this session, so this note does not quote a permission paragraph from it.

Secondary catalogues describe the ECR-RS as free for research and teaching, and they warn that a public product should confirm commercial use with the author. Bondwise is a public coaching app, even while it is a portfolio project. That is a commercial shaped use, so the items stay out of the codebase until you decide.

## Decision needed

1. You are fine using the nine sentences above in Bondwise, with the citation on the methodology page.
2. Or you want a short email to R. Chris Fraley before any item text is stored in the app.
3. Or the terms are not acceptable and we pick another instrument before writing scoring code.
