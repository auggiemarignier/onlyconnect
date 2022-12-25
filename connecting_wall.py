import PySimpleGUI as sg
from random import shuffle
from yaml import load, Loader
import sys


class Clue(sg.Button):
    def __init__(
        self,
        clue="This is a clue",
        connection="A connection",
        group_colour=None,
        **kwargs,
    ):
        self.clue = clue
        self.connection = connection
        self.activated = False
        super().__init__(
            clue,
            enable_events=True,
            font=("Helvetica", 24),
            size=(15, 4),
            auto_size_button=False,
            button_color=group_colour
            if group_colour is not None
            else Clue.default_colour(),
            expand_x=True,
            expand_y=True,
            **kwargs,
        )

    def activate(self, i):
        self.activated = True
        self.Update(button_color=Clue.selection_colour(i + 1))

    def deactivate(self):
        self.activated = False
        self.Update(button_color=Clue.default_colour())

    @staticmethod
    def default_colour():
        return Clue.selection_colour(0)

    @staticmethod
    def selection_colour(i):
        colours = [
            ("white", "blue"),
            ("black", "yellow"),
            ("black", "green"),
            ("black", "red"),
        ]
        return colours[i]


def start_popup(title, message):
    choice, _ = sg.Window(
        title,
        [
            [sg.Text(message, font=("Helvetica", 24))],
            [
                sg.Button("Go!", key="go", font=("Helvetica", 24)),
                sg.CloseButton("Cancel", key="cancel", font=("Helvetica", 24)),
            ],
        ],
        disable_close=True,
    ).read(close=True)
    return choice


def end_popup(title, message):
    choice, _ = sg.Window(
        title,
        [
            [sg.Text(message, font=("Helvetica", 24))],
            [sg.Button("View solution", key="viewsol", font=("Helvetica", 24))],
        ],
        disable_close=True,
    ).read(close=True)
    return choice


def load_clues(filename, group_colours=False, **kwargs):
    with open(filename) as file:
        data = load(file, Loader=Loader)
    clues = []
    for i, group in enumerate(data.keys()):
        for value in data[group]:
            clues.append(
                Clue(
                    value,
                    group,
                    Clue.selection_colour(i) if group_colours else None,
                    **kwargs,
                )
            )
    return clues


if __name__ == "__main__":
    sg.theme("LightBlue5")
    try:
        clue_file = sys.argv[1]
    except IndexError:
        clue_file = "clues.yml"

    clues = load_clues(clue_file)
    clue_strings = [clue.clue for clue in clues]
    shuffle(clues)
    time_limit = 3 * 60000  # milliseconds

    layout = [clues[i : i + 4] for i in range(0, len(clues), 4)]
    layout.append(
        [
            sg.ProgressBar(
                time_limit,
                orientation="h",
                size_px=(850, 20),
                key="progressbar",
            ),
        ]
    )

    window = sg.Window("Connecting Wall", layout, auto_size_text=True)
    progress_bar = window["progressbar"]

    selected = []
    groups_found = 0
    lives_remaining = 3
    timer = 0
    interval = 100  # ms
    frozen = False
    choice = 0

    choice = start_popup("Ready?", "Click 'Go' when you're ready!")
    if choice == "go":
        while True:
            event, values = window.read(timeout=interval if not frozen else None)
            timer += interval
            progress_bar.UpdateBar(timer)

            if event == sg.WIN_CLOSED:
                break
            elif event in clue_strings:
                print(event, end=": ")
                if not window[event].activated:
                    window[event].activate(groups_found)
                    selected.append(window[event])
                else:
                    window[event].deactivate()
                    selected.remove(window[event])

            if len(selected) == 4:
                same_group = all(
                    x.connection == selected[0].connection for x in selected[1:]
                )
                if same_group:
                    print("Group found!")
                    groups_found += 1
                    [clue.Update(disabled=True) for clue in selected]
                    if groups_found == 2:
                        print(f"{lives_remaining} lives remaining")
                else:
                    print("Incorrect")
                    [clue.deactivate() for clue in selected]
                    if groups_found == 2:
                        lives_remaining -= 1
                        print(
                            f"{lives_remaining} {'life' if lives_remaining == 1 else 'lives'} remaining"
                        )
                n_selected = 0
                selected = []

            dead = lives_remaining == 0
            solved = groups_found == 3
            out_of_time = timer >= time_limit
            if dead or solved or out_of_time:
                [clue.Update(disabled=True) for clue in clues]
                frozen = True

            if dead:
                choice = end_popup("FAILED!", "Out of lives - The wall has frozen")

            if solved:
                choice = end_popup("CONGRATULATIONS!", "You've solved the wall!")

            if out_of_time:
                choice = end_popup("FAILED!", "Out of time - The wall has frozen")

            if choice == "viewsol" or choice is None:
                window.Hide()
                solution_clues = load_clues(
                    clue_file, group_colours=True, disabled=True
                )  # annoyingly buttons can't be reused
                solution_layout = [
                    solution_clues[i : i + 4] for i in range(0, len(solution_clues), 4)
                ]
                solution_window = sg.Window(
                    "Connecting Wall Solution", solution_layout, auto_size_text=True
                )
                while True:
                    e, v = solution_window.read()
                    if e == sg.WIN_CLOSED:
                        solution_window.close()
                        window.close()
                        break

        window.close()
        try:
            solution_window.close()
        except NameError:  # undefined if X out of wall window
            pass
