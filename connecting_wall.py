import PySimpleGUI as sg


class Clue(sg.Button):
    def __init__(self, clue="This is a clue"):
        self.clue = clue
        self.activated = False
        super().__init__(clue, enable_events=True, font=50, auto_size_button=False)


layout = [
    [
        Clue("A"),
        Clue("B"),
        Clue("C"),
        Clue("D"),
    ],
    [
        Clue("D"),
        Clue("E"),
        Clue("F"),
        Clue("G"),
    ],
    [
        Clue("H"),
        Clue("I"),
        Clue("J"),
        Clue("K"),
    ],
    [
        Clue("L"),
        Clue("M"),
        Clue("N"),
        Clue("O"),
    ],
]

clue_strings = [clue.clue for sublist in layout for clue in sublist]

window = sg.Window("Connecting Wall", layout, auto_size_text=True)

while True:
    event, values = window.read()
    print(event)
    if event == sg.WIN_CLOSED:
        break
    elif event in clue_strings:
        if not window[event].activated:
            window[event].Update(button_color=("black", "yellow"))
            window[event].activated = True
        else:
            window[event].Update(button_color=("red", "green"))
            window[event].activated = False

window.close()
