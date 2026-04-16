import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import shuffle from 'lodash/shuffle';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'sudoku_tg';
  board: number[][] = Array.from({ length: 9 }, () => Array(9).fill(0));
  errors: boolean[][] = Array.from({ length: 9 }, () => Array(9).fill(false));
  loaded_numbers: boolean[][] = Array.from({ length: 9 }, () => Array(9).fill(false));
  correct: boolean[][] = Array.from({ length: 9 }, () => Array(9).fill(false));
  lockedCorrect: boolean[][] = Array.from({ length: 9 }, () => Array(9).fill(false));
  flag_Win: boolean = false;
  sRow: number | null = null;
  sCol: number | null = null;
  showDialog: boolean = false;


  onCellClick(row: number, col: number) {
    this.sRow = row;
    this.sCol = col;

  }
setCellValue(value: number) {
  if (this.sRow !== null && this.sCol !== null) {
    const row = this.sRow;
    const col = this.sCol;
    if (this.loaded_numbers[row][col]) return;
    this.lockedCorrect[row][col] = false;
    this.board[row][col] = value;
    const isValidMove = this.isValid(row, col, value);
    if (!isValidMove) {
      this.errors[row][col] = true;
      this.lockedCorrect[row][col] = false;
      return;
    }
    this.errors[row][col] = false;
    this.correct[row][col] = true;
    this.lockedCorrect[row][col] = true;
    setTimeout(() => {
      this.correct[row][col] = false;
    }, 1000);
    if (this.isWin()) {
      this.flag_Win = true;
    }

  }
}
  isValid(row: number, col: number, num: number): boolean {
    for (let i = 0; i < 9; i++) {
      if (i !== col && this.board[row][i] === num) return false;
      if (i !== row && this.board[i][col] === num) return false;
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const r = startRow + i;
        const c = startCol + j;

        if ((r !== row || c !== col) && this.board[r][c] === num) {
          return false;
        }
      }
    }

    return true;
  }
  recalculateErrors() {
    this.errors = Array.from({ length: 9 }, () => Array(9).fill(false));
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        const value = this.board[i][j];
        if (value === 0) continue;
        this.board[i][j] = 0;

      if (!this.isValid(i, j, value)) {
          if (this.lockedCorrect[i][j]) continue;
          if (!this.loaded_numbers[i][j]) {
            this.errors[i][j] = true;
          }
        }
      this.board[i][j] = value;
      }
    }
}
isWin(): boolean {
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (this.board[i][j] === 0 || this.errors[i][j]) {
        return false;
      }
    }
  }
  return true;
}
findEmpty(): [number, number] | null {
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (this.board[i][j] === 0) {
        return [i, j];
      }
    }
  }
  return null;
}

solve(): boolean {
  const empty = this.findEmpty();
  if (!empty) {
    return true;
  }
  const [row, col] = empty;
  const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (let num of numbers) {
    if (this.isValid(row, col, num)) {
      this.board[row][col] = num;

      if (this.solve()) {
        return true;
      }
      this.board[row][col] = 0;
    }
  }
  return false;
}
getGeneratePart(){
  this.board = Array.from({ length: 9 }, () => Array(9).fill(0));
  this.solve();
}
removeNumbers(count: number) {
  let r = 0;

  while (r < count) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);

    if (this.board[row][col] !== 0) {
      this.board[row][col] = 0;
      r++;
    }
  }
}
generate(count: number) {
  this.flag_Win = false;
  this.showDialog = false;
  this.getGeneratePart();
  this.removeNumbers(count);
  this.loaded_numbers = this.board.map(row => row.map(cell => cell !== 0));
  this.recalculateErrors();
}
}
