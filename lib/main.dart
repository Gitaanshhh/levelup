import 'package:flutter/material.dart';

import 'pages/notes.dart';

/*
App Version

Widgets
Text -> style, textAlign, overflow, maxLines
Button -> color, elevation, disabledColor, enabled
Row
Coloumn
Image

Dart -> Statically typed lang, has dynamic type vars tho -> dynamic name = 'adw'; name = 30; //works

Dtypes :
    int
    String
    List l = ['a', 'b'], l.add(10), l.remove('b')
    List <String> l = ['a'], l.add(10) -> error

OOP :
    Class obj = Class();
    this and super keywords
    childClass extends parentClass {
        childClass(String name) : super(name);
    }
    constructor -> className(String name) {...};

*/

void main () {
  runApp(const MyApp());
}

// => runApp(MaterialApp(
//   home : Home(),
// ));


class MyApp extends StatelessWidget{
  
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      debugShowCheckedModeBanner: false,
      home : NotesPage(),
    );
  }
}