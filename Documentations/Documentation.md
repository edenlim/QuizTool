# Design Phase
## Wireframing
The wireframing was the first step of the Design process. A preliminary sketch of how a universal quiz widget was done on GoodNotes. The preliminary sketches were made from a combination of comparison with previous Quiz-like features from the various projects in Pottkinder, as well as comparison to common quiz templates.

The wireframing was the first step as it enables me to visualise the components, and isolate them further down the design process at a glance.

During the process, I have identified several useful key component for the projects. This can be separated into two categories:
- Must have Components
    - Question field
    - Answer field
- Optional Component dependent on Quiz Type
    - Question Traversal Buttons
- Totally Optional Components
    - Error Messages
    - Timer
    - Page Indicator

The process of wire framing made it the scope of the quiz tool clearer:
1. Single Question Modes
    - Must be correct to advance
        - Blocks next button until you get the correct answer
    - Show Answer Mode when wrong
        - Can be wrong, but tells you the right answer
    - Skippable Mode
        - Treated as wrong
    - Silent Mode
        - Doesn't Tell you the answer
    
2. Multi Question Modes
    - Silent Mode and Skippable mode

Question Type:
- Boolean: Adds to score
- Weighted: Adds to Axis


Results page:
1. Single Question and Multi Question Modes
    - Shows the total correct score
    - Can tell you which questions are wrong


DLC:
- Scoring base on timer
- Time limit


# LAZY LOADING
The html only builds when needed to reduce memory garbage