/**
 * Entry point for a Scala debug session.
 *
 * The shared JDI adapter launches this class. It loads the compiled Solution
 * object (or class) reflectively and calls its main method, or the method with
 * the most parameters when there is none, with zero values: the debug dock
 * passes no test-case arguments, and this keeps breakpoints inside a solution
 * reachable. Array parameters get a small non-empty array so loops run.
 */
import java.lang.reflect.Array;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;

public final class CodebroMain {
  public static void main(String[] args) throws Exception {
    try {
      Class<?> objectClass = find("Solution$");
      Class<?> companion = find("Solution");
      if (objectClass != null) {
        runObject(objectClass, companion);
      } else if (companion != null) {
        runClass(companion);
      } else {
        System.err.println("codebro: the source does not declare a Solution object or class");
      }
    } catch (Throwable error) {
      error.printStackTrace();
    }
  }

  private static Class<?> find(String name) {
    try {
      return Class.forName(name, false, CodebroMain.class.getClassLoader());
    } catch (ClassNotFoundException error) {
      return null;
    }
  }

  private static void runObject(Class<?> objectClass, Class<?> companion) throws Exception {
    Object instance = objectClass.getField("MODULE$").get(null);
    Method main = companion == null ? null : staticMain(companion);
    if (main != null) {
      main.invoke(null, (Object) new String[0]);
      return;
    }
    main = instanceMain(objectClass);
    if (main != null) {
      main.invoke(instance, (Object) new String[0]);
      return;
    }
    Method target = pickMethod(objectClass);
    if (target == null) {
      System.err.println("codebro: the Solution object has no callable method");
      return;
    }
    invoke(instance, target);
  }

  private static void runClass(Class<?> solutionClass) throws Exception {
    Method main = staticMain(solutionClass);
    if (main != null) {
      main.invoke(null, (Object) new String[0]);
      return;
    }
    Method target = pickMethod(solutionClass);
    if (target == null) {
      System.err.println("codebro: the Solution class has no callable method");
      return;
    }
    Object instance = solutionClass.getDeclaredConstructor().newInstance();
    invoke(instance, target);
  }

  private static Method staticMain(Class<?> type) {
    try {
      Method method = type.getDeclaredMethod("main", String[].class);
      return Modifier.isStatic(method.getModifiers()) ? method : null;
    } catch (NoSuchMethodException error) {
      return null;
    }
  }

  private static Method instanceMain(Class<?> type) {
    for (Method method : type.getMethods()) {
      if (method.getName().equals("main")
          && method.getParameterCount() == 1
          && method.getParameterTypes()[0] == String[].class
          && !Modifier.isStatic(method.getModifiers())) {
        return method;
      }
    }
    return null;
  }

  private static Method pickMethod(Class<?> type) {
    Method best = null;
    for (Method method : type.getDeclaredMethods()) {
      if (method.isSynthetic() || method.isBridge()) continue;
      if (Modifier.isStatic(method.getModifiers())) continue;
      if (method.getDeclaringClass() != type) continue;
      if (method.getName().startsWith("$") || method.getName().contains("$anonfun$")) continue;
      if (method.getName().equals("main")) continue;
      if (best == null || method.getParameterCount() > best.getParameterCount()) best = method;
    }
    return best;
  }

  private static void invoke(Object instance, Method method) throws Exception {
    Class<?>[] types = method.getParameterTypes();
    Object[] values = new Object[types.length];
    for (int i = 0; i < types.length; i += 1) values[i] = defaultValue(types[i]);
    try {
      method.invoke(instance, values);
    } catch (InvocationTargetException error) {
      Throwable cause = error.getCause() != null ? error.getCause() : error;
      cause.printStackTrace();
    }
  }

  private static Object defaultValue(Class<?> type) {
    if (!type.isPrimitive()) {
      if (type == String.class) return "codebro";
      if (type.isArray()) {
        Object array = Array.newInstance(type.getComponentType(), 3);
        Class<?> component = type.getComponentType();
        if (!component.isPrimitive()) {
          for (int i = 0; i < 3; i += 1) Array.set(array, i, defaultValue(component));
        }
        return array;
      }
      return null;
    }
    if (type == boolean.class) return false;
    if (type == char.class) return '\0';
    if (type == byte.class) return (byte) 0;
    if (type == short.class) return (short) 0;
    if (type == int.class) return 0;
    if (type == long.class) return 0L;
    if (type == float.class) return 0f;
    if (type == double.class) return 0d;
    return null;
  }
}
