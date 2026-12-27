// Python's own turtle module, for the Python course. It follows the real one (docs.python.org/3/library/turtle.html),
// so programs written here also run in Python on any computer. The middle is 0, 0 and y goes up.
// It's Python source, run by Skulpt. _turtle_do is given by python() in runner.js.
window.TURTLE_PY = `
import math as _math
_do = _turtle_do
_pens = []

def _color(c):
    if len(c) == 1:
        c = c[0]
    if isinstance(c, str):
        return c
    top = 1.0 if max(c) <= 1 else 255.0
    return "rgb(" + ", ".join([str(int(round(v / top * 255))) for v in c]) + ")"

def _xy(x, y):
    if y is None:
        return float(x[0]), float(x[1])
    return float(x), float(y)

class Turtle:
    def __init__(self, shape="classic", visible=True):
        self._id = len(_pens)
        _pens.append(self)
        self._shape = shape
        self._size = 1
        self._start(visible)

    def _start(self, visible):
        self._x = 0.0
        self._y = 0.0
        self._h = 0.0
        self._down = True
        self._w = 1
        self._pc = "black"
        self._fc = "black"
        self._vis = visible
        self._path = None
        self._show()

    def _show(self):
        _do("pen", self._id, self._x, self._y, self._h, self._shape, self._fc, self._pc, self._vis, self._size)

    def _move(self, x, y):
        if self._down:
            _do("line", self._id, self._x, self._y, x, y, self._pc, self._w)
        self._x = x
        self._y = y
        if self._path is not None:
            self._path.append([x, y])
        self._show()

    def forward(self, distance):
        a = _math.radians(self._h)
        self._move(self._x + _math.cos(a) * distance, self._y + _math.sin(a) * distance)

    def backward(self, distance):
        self.forward(-distance)

    def left(self, angle):
        self._h = (self._h + angle) % 360
        self._show()

    def right(self, angle):
        self.left(-angle)

    def goto(self, x, y=None):
        x, y = _xy(x, y)
        self._move(x, y)

    def setx(self, x):
        self._move(float(x), self._y)

    def sety(self, y):
        self._move(self._x, float(y))

    def setheading(self, angle):
        self._h = angle % 360
        self._show()

    def home(self):
        self.goto(0, 0)
        self.setheading(0)

    def circle(self, radius, extent=None, steps=None):
        full = 360 if extent is None else extent
        n = steps or max(4, int(min(60, 11 + abs(radius) / 3) * abs(full) / 360) + 1)
        turn = full / float(n)
        side = 2.0 * radius * _math.sin(_math.radians(turn) / 2)
        if radius < 0:
            turn = -turn
            side = -side
        self._h += turn / 2
        for i in range(n):
            self.forward(side)
            self._h += turn
        self._h = (self._h - turn / 2) % 360
        self._show()

    def dot(self, size=None, *color):
        if size is not None and not isinstance(size, (int, float)):
            color = (size,) + color
            size = None
        if size is None:
            size = max(self._w + 4, self._w * 2)
        _do("dot", self._id, self._x, self._y, size, _color(color) if color else self._pc)

    def stamp(self):
        _do("stamp", self._id, self._x, self._y, self._h, self._shape, self._fc, self._pc, self._size)

    def write(self, arg, move=False, align="left", font=("Arial", 8, "normal")):
        _do("write", self._id, str(arg), self._x, self._y, align, str(font[0]), font[1], font[2] if len(font) > 2 else "normal", self._pc)

    def penup(self):
        self._down = False

    def pendown(self):
        self._down = True

    def isdown(self):
        return self._down

    def pensize(self, width=None):
        if width is None:
            return self._w
        self._w = width

    def pencolor(self, *c):
        if not c:
            return self._pc
        self._pc = _color(c)
        self._show()

    def fillcolor(self, *c):
        if not c:
            return self._fc
        self._fc = _color(c)
        self._show()

    def color(self, *c):
        if not c:
            return self._pc, self._fc
        if len(c) == 2:
            self._pc = _color((c[0],))
            self._fc = _color((c[1],))
        else:
            self._pc = self._fc = _color(c)
        self._show()

    def begin_fill(self):
        self._path = [[self._x, self._y]]
        _do("hole", self._id)

    def end_fill(self):
        if self._path is not None:
            _do("fill", self._id, self._path, self._fc)
        self._path = None

    def filling(self):
        return self._path is not None

    def clear(self):
        _do("wipe", self._id)

    def reset(self):
        self.clear()
        self._start(True)

    def hideturtle(self):
        self._vis = False
        self._show()

    def showturtle(self):
        self._vis = True
        self._show()

    def isvisible(self):
        return self._vis

    def shape(self, name=None):
        if name is None:
            return self._shape
        if name not in ("classic", "arrow", "turtle", "circle", "square", "triangle", "blank"):
            raise ValueError("There is no shape named " + str(name))
        self._shape = name
        self._show()

    def shapesize(self, size=None, length=None, outline=None):
        if size is None:
            return self._size
        self._size = size
        self._show()

    def speed(self, speed=None):
        return 0

    def xcor(self):
        return self._x

    def ycor(self):
        return self._y

    def pos(self):
        return (self._x, self._y)

    def heading(self):
        return self._h

    def distance(self, x, y=None):
        if isinstance(x, Turtle):
            x, y = x._x, x._y
        x, y = _xy(x, y)
        return _math.sqrt((x - self._x) ** 2 + (y - self._y) ** 2)

    def towards(self, x, y=None):
        if isinstance(x, Turtle):
            x, y = x._x, x._y
        x, y = _xy(x, y)
        return _math.degrees(_math.atan2(y - self._y, x - self._x)) % 360

    def getscreen(self):
        return Screen()

    fd = forward
    bk = back = backward
    lt = left
    rt = right
    setpos = setposition = goto
    seth = setheading
    pu = up = penup
    pd = down = pendown
    width = pensize
    ht = hideturtle
    st = showturtle
    position = pos
    turtlesize = shapesize

Pen = Turtle

class _Screen:
    def __init__(self):
        self._bg = "white"

    def bgcolor(self, *c):
        if not c:
            return self._bg
        self._bg = _color(c)
        _do("bg", self._bg)

    def setup(self, width=400, height=300, startx=None, starty=None):
        pass

    def title(self, text):
        pass

    def colormode(self, mode=None):
        pass

    def window_width(self):
        return 400

    def window_height(self):
        return 300

    def tracer(self, n=None, delay=None):
        if n is not None:
            _do("tracer", bool(n))

    def update(self):
        _do("update")

    def listen(self, xdummy=None, ydummy=None):
        _do("listen")

    def onkeypress(self, fun, key=None):
        _do("key", fun, key, True)

    def onkeyrelease(self, fun, key):
        _do("key", fun, key, False)

    def onclick(self, fun, btn=1, add=None):
        _do("click", fun)

    def ontimer(self, fun, t=0):
        _do("timer", fun, t)

    def clear(self):
        for p in _pens:
            p.clear()

    def turtles(self):
        return list(_pens)

    def mainloop(self):
        pass

    def exitonclick(self):
        self.onclick(lambda x, y: _do("bye"))

    def bye(self):
        _do("bye")

    onkey = onkeyrelease
    onscreenclick = onclick
    clearscreen = clear
    done = mainloop

_screen = _Screen()

def Screen():
    return _screen

_first = []

def _pen():
    if not _first:
        _first.append(Turtle())
    return _first[0]
`;
{ // turtle.forward(50) and friends use one turtle that's made the first time it's needed
  const names = { p: 'forward fd backward bk back left lt right rt goto setpos setposition setx sety setheading seth home circle dot stamp write penup pu up pendown pd down isdown pensize width pencolor fillcolor color begin_fill end_fill filling clear reset hideturtle ht showturtle st isvisible shape shapesize turtlesize speed xcor ycor pos position heading distance towards', s: 'bgcolor setup title colormode window_width window_height tracer update listen onkeypress onkeyrelease onkey onscreenclick onclick ontimer clearscreen turtles mainloop done exitonclick bye' };
  for (const [k, list] of Object.entries(names)) for (const n of list.split(' ')) window.TURTLE_PY += `\ndef ${n}(*a, **k):\n    return ${k === 'p' ? '_pen()' : '_screen'}.${n}(*a, **k)\n`;
}
