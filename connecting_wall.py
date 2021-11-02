import PySimpleGUI as sg


class Clue(sg.Button):
    def __init__(self, clue="This is a clue"):
        self.clue = clue
        self.activated = False
        super().__init__(
            clue,
            enable_events=True,
            font=50,
            auto_size_button=False,
            button_color=Clue.default_colour(),
        )

    @staticmethod
    def default_colour():
        return ("white", "blue")


layout = [
    [
        Clue("A"),
        Clue("B"),
        Clue("C"),
        Clue("D"),
    ],
    [
        Clue("E"),
        Clue("F"),
        Clue("G"),
        Clue("H"),
    ],
    [
        Clue("I"),
        Clue("J"),
        Clue("K"),
        Clue("L"),
    ],
    [
        Clue("M"),
        Clue("N"),
        Clue("O"),
        Clue("P"),
    ],
]

clue_strings = [clue.clue for sublist in layout for clue in sublist]

window = sg.Window("Connecting Wall", layout, auto_size_text=True)

n_selected = 0
while True:
    event, values = window.read()
    print(event)
    if event == sg.WIN_CLOSED:
        break
    elif event in clue_strings:
        if not window[event].activated:
            window[event].Update(button_color=("black", "yellow"))
            window[event].activated = True
            n_selected += 1
        else:
            window[event].Update(button_color=Clue.default_colour())
            window[event].activated = False
            n_selected -= 1

    if n_selected == 4:
        selected = [clue.clue for sublist in layout for clue in sublist if clue.activated]
        print(selected)

window.close()
