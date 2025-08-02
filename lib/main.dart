import 'package:flutter/material.dart';

/*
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

void main () => runApp(MaterialApp(
  home : Home(),
));


class Home extends StatelessWidget{
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Level Up!'),
        centerTitle: true,
        backgroundColor: Colors.indigo,
      ),
      body: Center(
        child: Text(
          'The base app',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            letterSpacing: 2,
            color: Colors.grey[600],
            fontFamily: 'Playwrite',
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: (){},
        child: Text('Click'),
      ),
    );
  }
}