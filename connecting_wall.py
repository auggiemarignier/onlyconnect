import PySimpleGUI as sg
from random import shuffle
import time


class Clue(sg.Button):
    def __init__(self, clue="This is a clue", connection="A connection"):
        self.clue = clue
        self.connection = connection
        self.activated = False
        super().__init__(
            clue,
            enable_events=True,
            font=50,
            auto_size_button=False,
            button_color=Clue.default_colour(),
        )

    def activate(self):
        self.activated = True

    def deactivate(self):
        self.activated = False

    @staticmethod
    def default_colour():
        return ("white", "blue")

    @staticmethod
    def selection_colour(i):
        colours = [("black", "yellow"), ("black", "green"), ("black", "red")]
        return colours[i]


clues = [
    Clue("A", "Group1"),
    Clue("B", "Group1"),
    Clue("C", "Group1"),
    Clue("D", "Group1"),
    Clue("E", "Group2"),
    Clue("F", "Group2"),
    Clue("G", "Group2"),
    Clue("H", "Group2"),
    Clue("I", "Group3"),
    Clue("J", "Group3"),
    Clue("K", "Group3"),
    Clue("L", "Group3"),
    Clue("M", "Group4"),
    Clue("N", "Group4"),
    Clue("O", "Group4"),
    Clue("P", "Group4"),
]
shuffle(clues)

layout = [clues[i : i + 4] for i in range(0, len(clues), 4)]
clue_strings = [clue.clue for sublist in layout for clue in sublist]

time_limit = 3 * 60000  # milliseconds
layout.append(
    [
        sg.ProgressBar(
            time_limit,
            orientation="h",
            size=(75, 20),
            key="progressbar",
        )
    ]
)

window = sg.Window("Connecting Wall", layout, auto_size_text=True)
progress_bar = window["progressbar"]

selected = []
groups_found = 0
lives_remaining = 3
timer = 0
frozen = False
while True:
    event, values = window.read(timeout=100 if not frozen else None)  # 100ms
    timer += 100  # counts every 10ms
    progress_bar.UpdateBar(timer)
    if event == sg.WIN_CLOSED:
        break
    elif event in clue_strings:
        print(event, end=": ")
        if not window[event].activated:
            window[event].Update(button_color=Clue.selection_colour(groups_found))
            window[event].activate()
            selected.append(window[event])
        else:
            window[event].Update(button_color=Clue.default_colour())
            window[event].deactivate()
            selected.remove(window[event])

    if len(selected) == 4:
        same_group = all(x.connection == selected[0].connection for x in selected[1:])
        if same_group:
            # rearrange wall
            print("Group found!")
            groups_found += 1
            for clue in selected:
                clue.Update(disabled=True)
            if groups_found == 2:
                print(f"{lives_remaining} lives remaining")
        else:
            print("Incorrect")
            for clue in selected:
                clue.Update(button_color=Clue.default_colour())
                clue.deactivate()
            if groups_found == 2:
                lives_remaining -= 1
                print(
                    f"{lives_remaining} {'life' if lives_remaining == 1 else 'lives'} remaining"
                )
        n_selected = 0
        selected = []

    out_of_time = timer >= time_limit
    if lives_remaining == 0 or groups_found == 3 or out_of_time:
        [clue.Update(disabled=True) for clue in clues]
        frozen = True

    if lives_remaining == 0:
        sg.popup_ok("Out of lives - The wall has frozen")

    if groups_found == 3:
        sg.popup_ok("Congratualtions! You've solved the wall!")

    if out_of_time:
        sg.popup_ok("Out of time - The wall has frozen")

window.close()
