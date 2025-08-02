import 'package:flutter/material.dart';

class NotesPage extends StatefulWidget {
  const NotesPage({super.key});

  @override
  State<NotesPage> createState() => _NotesPageState();
// Widget build(BuildContext context) {
//   return const Placeholder();
// }
}

class _NotesPageState extends State<NotesPage> {

  // Functions


  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Level Up!'),
        centerTitle: true,
        backgroundColor: Colors.indigo,
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        child : Icon(Icons.add),
      ),
    );
  }
}
