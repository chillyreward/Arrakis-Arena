import type { Lesson, Path } from "./types";
import { code, quiz, read, type } from "./dsl";

/** CMT 211 OOP II and the Java track, for someone who already knows Python and TypeScript. */
const L: Lesson[] = [
  {
    id: "java-1", title: "From Python and TypeScript to Java", blurb: "Compile, run on the JVM, and every type declared.",
    steps: [
      read("The shape of a program", "Java code lives in **classes**; execution starts at `public static void main(String[] args)`. The compiler `javac` turns `.java` source into **bytecode** (`.class` files), and the **JVM** runs that bytecode on any platform, compiling hot code to machine code as it runs (JIT). Types are **static** and checked at compile time, like TypeScript, but they are also real at run time (with one exception, generics, in lesson 3).", { code: [code("java", `
public class Hello {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 10; i++) sum += i;
        System.out.println("Sum: " + sum);   // Sum: 55
    }
}`, "Hello.java: compile with javac Hello.java, run with java Hello")] }),
      quiz("What does javac produce?", ["Bytecode for the JVM", "A native .exe", "JavaScript", "Python bytecode"], 0, "Bytecode in .class files. The JVM runs it, which is how the same build runs on Windows, Linux and macOS.", undefined, true),
      quiz("Which is a primitive type in Java, not an object?", ["int", "Integer", "String", "ArrayList"], 0, "int, long, double, boolean, char and the rest are primitives. Integer is the object wrapper, needed in collections."),
      type("What does the program above print? Type the exact output.", ["Sum: 55", "sum: 55"], "1 + 2 + … + 10 = 55.", ["n(n + 1)/2."]),
    ],
  },
  {
    id: "java-2", title: "Classes, interfaces, polymorphism", blurb: "Overriding versus overloading, abstract versus interface.",
    steps: [
      read("Inheritance and interfaces", "A class **extends** one superclass and can **implement** many interfaces. An **abstract class** can hold state and some method bodies but cannot be instantiated; an **interface** is a contract (with optional default methods). **Overriding**: a subclass redefines a method with the same signature, and the call is chosen at run time by the object's real class (**dynamic dispatch**). **Overloading**: several methods share a name with different parameter lists, chosen at compile time.", { code: [code("java", `
abstract class Shape { abstract double area(); }
class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}
class Square extends Shape {
    private final double s;
    Square(double s) { this.s = s; }
    @Override double area() { return s * s; }
}
Shape sh = new Square(3);
System.out.println(sh.area());   // 9.0, Square's version, chosen at run time`, "Polymorphism")] }),
      quiz("sh is declared as Shape but holds a Square. Whose area() runs?", ["Square's", "Shape's", "Neither, it is a compile error", "Circle's"], 0, "Dynamic dispatch uses the object's actual class.", undefined, true),
      quiz("Two methods print(int x) and print(String s) in the same class are an example of:", ["Overloading", "Overriding", "Inheritance", "Encapsulation"], 0, "Same name, different parameters, resolved at compile time."),
      quiz("When prefer an interface to an abstract class?", ["When unrelated classes should share a capability (a class can implement many interfaces)", "When you need private fields", "When you want constructors", "Never, abstract classes are always better"], 0, "A class extends only one class, so capabilities like Comparable or Runnable are interfaces."),
      quiz("Why is r marked private final in Circle?", ["Encapsulation and immutability: nothing outside can change the radius after construction", "It makes area() faster", "Java requires it", "So subclasses can change it"], 0, "Private hides it, final fixes it. Immutable objects are easier to reason about and safe to share between threads."),
    ],
  },
  {
    id: "java-3", title: "Collections and generics", blurb: "List, Set, Map, and the equals and hashCode contract.",
    steps: [
      read("The collections framework", "**List** (ordered, duplicates allowed): ArrayList is a dynamic array, LinkedList a doubly linked list. **Set** (no duplicates): HashSet (hash table), TreeSet (sorted, red-black tree). **Map** (key to value): HashMap, TreeMap. **Generics** give type safety: `List<String>` only holds strings, checked at compile time. Java implements generics by **erasure**: at run time a `List<String>` is just a `List`, which is why you cannot write `new T()` or check `instanceof List<String>`.\n\nIf you put your own objects in a HashSet or use them as HashMap keys, override **equals and hashCode together**: equal objects must have equal hash codes, or the map will look in the wrong bucket."),
      quiz("You need fast lookup of a phone number by name. Which collection?", ["HashMap<String, String>", "ArrayList<String>", "TreeSet<String>", "LinkedList<String>"], 0, "A map from key to value with average O(1) lookup.", undefined, true),
      quiz("You override equals() in a Point class but not hashCode(). What breaks?", ["Equal points can land in different hash buckets, so HashSet and HashMap fail to find them", "Nothing", "The code does not compile", "Sorting breaks"], 0, "The contract: a.equals(b) implies a.hashCode() == b.hashCode().", undefined, true),
      quiz("Why can't a Java List hold an int directly?", ["Generics work with objects, so int is boxed into Integer", "Lists are only for strings", "int is too large", "It can, with no conversion"], 0, "Autoboxing converts int to Integer automatically, at some cost in memory and speed."),
      type("What is the name of Java's technique of removing generic type information at compile time? One word.", ["erasure", "type erasure"], "Type erasure keeps compatibility with pre-generics bytecode.", ["Erased."]),
    ],
  },
  {
    id: "java-4", title: "Exceptions and resources", blurb: "Checked versus unchecked, and try-with-resources.",
    steps: [
      read("Two kinds", "**Checked exceptions** (IOException, SQLException) must be caught or declared with `throws`: the compiler makes you deal with failures that are expected in normal operation. **Unchecked exceptions** (RuntimeException and its subclasses: NullPointerException, IllegalArgumentException, IndexOutOfBoundsException) signal bugs and need not be declared. **try-with-resources** closes files, sockets and database connections automatically, even if an exception is thrown.", { code: [code("java", `
try (BufferedReader in = Files.newBufferedReader(Path.of("marks.csv"))) {
    String line;
    while ((line = in.readLine()) != null) process(line);
} catch (IOException e) {
    System.err.println("Could not read marks: " + e.getMessage());
}   // in is closed here, whatever happened`, "Reading a file safely")] }),
      quiz("Which is a checked exception?", ["IOException", "NullPointerException", "ArithmeticException", "IllegalStateException"], 0, "IOException must be caught or declared. The others are unchecked RuntimeExceptions.", undefined, true),
      quiz("What does try-with-resources guarantee?", ["The resource's close() runs when the block exits, normally or by exception", "No exception can occur", "The file is read faster", "The exception is ignored"], 0, "Any AutoCloseable declared in the parentheses is closed automatically."),
      quiz("Catching Exception everywhere and printing nothing is bad because:", ["It hides bugs and leaves the program in an unknown state", "It is slow", "The compiler forbids it", "It closes files early"], 0, "Catch what you can handle; let the rest propagate, or log it with context."),
    ],
  },
  {
    id: "java-5", title: "Equality traps", blurb: "== versus equals, and the Integer cache.",
    steps: [
      read("Two kinds of equal", "For objects, `==` compares **references** (is it the same object?), while `.equals()` compares **values**, as the class defines them. Strings built at run time are different objects even with the same text, so compare strings with `equals`. A classic trap: `Integer` values from −128 to 127 are **cached** by autoboxing, so `==` happens to work for small numbers and then fails for larger ones.", { code: [code("java", `
Integer a = 127, b = 127;
System.out.println(a == b);        // true  (same cached object)
Integer c = 128, d = 128;
System.out.println(c == d);        // false (two different objects)
System.out.println(c.equals(d));   // true
String s = new String("chama");
System.out.println(s == "chama");      // false
System.out.println(s.equals("chama")); // true`, "Run it and see")] }),
      quiz("Integer x = 1000, y = 1000; what does x == y print?", ["false", "true", "It does not compile", "It throws"], 0, "1000 is outside the default cache, so two Integer objects are created and == compares references.", undefined, true),
      quiz("How should you compare two Strings for the same text?", ["a.equals(b)", "a == b", "a.compareTo(b) == 1", "a.hashCode() == b.hashCode()"], 0, "equals compares contents. Equal hash codes do not guarantee equal strings."),
      quiz("Why does Integer a = 127, b = 127; a == b print true?", ["Autoboxing reuses cached Integer objects from −128 to 127", "== compares values for Integer", "127 is a primitive", "The JVM merges all equal numbers"], 0, "Relying on it is a bug waiting to happen; use equals or compare ints."),
    ],
  },
];

export const JAVA_PATH: Path = { id: "java", name: "Java", tagline: "CMT 211 and the Java track: the JVM, polymorphism, collections, exceptions, equality traps.", lessons: L };
