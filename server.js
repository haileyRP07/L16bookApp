import React, { useState, useEffect } from "react";
import { View, TextInput, Text, StyleSheet } from "react-native";

const express = require("express");
const mysql = require("mysql2/promise");
require("dotenv").config();
const port = 3000;

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 100,
    queueLimit: 0,
};

const app = express();
app.use(express.json());

app.listen(port, () => {
    console.log("server running on port", port);
});

app.get("/allbooks", async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute("SELECT * FROM books");
        await connection.end();
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "server error for allbooks" });
    }
});

app.post("/addbook", async (req, res) => {
    try {
        const { book_title, book_pic } = req.body;

        const connection = await mysql.createConnection(dbConfig);
        await connection.execute(
            "INSERT INTO books (book_title, book_pic) VALUES (?, ?)",
            [book_title, book_pic]
        );
        await connection.end();

        res.status(201).json({
            message: `book "${book_title}" has been added`,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "server error - could not add book",
        });
    }
});

app.put("/updatebook/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { book_title, book_pic } = req.body;

        const connection = await mysql.createConnection(dbConfig);
        await connection.execute(
            "UPDATE books SET book_title = ?, book_pic = ? WHERE id = ?",
            [book_title, book_pic, id]
        );
        await connection.end();

        res.json({ message: "book has been updated" });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "server error - could not update book",
        });
    }
});

app.delete("/deletebook/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const connection = await mysql.createConnection(dbConfig);
        await connection.execute(
            "DELETE FROM books WHERE id = ?", [id]
        );
        await connection.end();

        res.json({ message: "book deleted" });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "server error - could not delete book",
        });
    }
});

useEffect(() => {
    fetch()
      .then((res) => res.json())
      .then((data) => {
        setBooks(data);
        setFilteredBooks(data);
      })
      .catch((err) => console.error(err));
  }, []);

  const filterBooks = (text) => {
    setSearchText(text);

    if (text === "") {
      setFilteredBooks(books);
    } else {
      const filtered = books.filter((item) =>
        item.book_title.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredBooks(filtered);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.book_title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Book List</Text>

      <TextInput
        style={styles.search}
        placeholder="Search books..."
        value={searchText}
        onChangeText={filterBooks}
      />

      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />
    </View>
  );