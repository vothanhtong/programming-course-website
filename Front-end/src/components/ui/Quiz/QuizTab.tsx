import React, { useState, useEffect } from 'react';
import quizApi from '../../../api/quizApi';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTheme } from '../../../contexts/ThemeContext';

interface QuizTabProps {
  courseId: string;
}

const QuizTab: React.FC<QuizTabProps> = ({ courseId }) => {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { student  } = useAuthStore();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  const [activeQuiz, setActiveQuiz] = useState<any | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<any | null>(null);
  const [quizReview, setQuizReview] = useState<any | null>(null);

  useEffect(() => {
    fetchData();
  }, [courseId, student]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const resQuizzes = await quizApi.getCourseQuizzes(courseId);
      setQuizzes(resQuizzes.quizzes || []);
      
      if (student) {
        const resHistory = await quizApi.getStudentQuizHistory(courseId);
        setHistory(resHistory.history || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async (quizId: string) => {
    if (!student) {
      alert('Vui lòng đăng nhập để làm bài.');
      return;
    }
    try {
      const res = await quizApi.getQuizForStudent(quizId);
      setActiveQuiz(res.quiz);
      setAnswers(new Array(res.quiz.questions.length).fill(-1));
      setResult(null);
      setQuizReview(null);
    } catch (err) {
      alert('Không thể tải bài tập.');
    }
  };

  const selectAnswer = (questionIndex: number, optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const submitQuiz = async () => {
    if (answers.includes(-1)) {
      alert('Vui lòng trả lời tất cả các câu hỏi.');
      return;
    }
    try {
      const res = await quizApi.submitQuiz(activeQuiz._id, answers);
      setResult(res.result);
      setQuizReview(res.quizReview);
      fetchData(); // Reload history
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  if (loading) return <div className={isDark ? 'text-slate-300' : 'text-slate-700'}>Đang tải bài tập...</div>;

  if (activeQuiz && !result) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{activeQuiz.title}</h2>
          <button onClick={() => setActiveQuiz(null)} className="btn btn-outline-light px-4 py-2 text-sm">Quay lại</button>
        </div>
        <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'} mb-4`}>{activeQuiz.description}</p>
 
        {activeQuiz.questions.map((q: any, i: number) => (
          <div key={i} className={`border rounded-xl p-5 mb-4 shadow-sm ${isDark ? 'border-[rgba(59,130,246,0.15)] bg-[rgba(15,23,42,0.6)]' : 'border-slate-200 bg-white'}`}>
            <h3 className={`font-semibold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Câu {i + 1}: {q.questionText}</h3>
            <div className="space-y-2">
              {q.options.map((opt: string, optIdx: number) => (
                <div 
                  key={optIdx} 
                  onClick={() => selectAnswer(i, optIdx)}
                  className={`p-3.5 border rounded-lg cursor-pointer transition-colors ${
                    answers[i] === optIdx 
                      ? isDark 
                        ? 'border-blue-500 bg-blue-950/40 text-blue-300' 
                        : 'border-blue-500 bg-blue-50 text-blue-700 font-semibold'
                      : isDark
                        ? 'border-[rgba(59,130,246,0.15)] text-slate-300 hover:bg-slate-800/40'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-medium mr-2">{String.fromCharCode(65 + optIdx)}.</span> {opt}
                </div>
              ))}
            </div>
          </div>
        ))}
 
        <div className="text-right">
          <button onClick={submitQuiz} className="btn btn-primary px-6 py-2.5 font-bold">
            Nộp Bài
          </button>
        </div>
      </div>
    );
  }

  if (result && quizReview) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className={`text-center p-8 border rounded-xl shadow-lg ${isDark ? 'border-[rgba(59,130,246,0.18)] bg-[rgba(15,23,42,0.7)]' : 'border-slate-200 bg-white'}`}>
          <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{activeQuiz.title}</h2>
          <div className="text-4xl font-extrabold mb-2" style={{ color: result.passed ? '#10b981' : '#ef4444' }}>
            {result.score.toFixed(1)}%
          </div>
          <p className={`font-bold text-lg ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{result.passed ? '🎉 CHÚC MỪNG BẠN ĐÃ VƯỢT QUA!' : '❌ BẠN CHƯA ĐẠT ĐIỂM YÊU CẦU'}</p>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>Đúng {result.correctAnswers} / {result.totalQuestions} câu</p>
          <button onClick={() => setActiveQuiz(null)} className="mt-4 btn btn-primary px-6 py-2.5 font-semibold">Trở về danh sách</button>
        </div>

        <h3 className={`text-xl font-bold mt-8 mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Xem Lại Đáp Án</h3>
        {quizReview.questions.map((q: any, i: number) => {
          const isCorrect = answers[i] === q.correctOptionIndex;
          return (
            <div key={i} className={`border rounded-xl p-5 mb-4 ${
              isCorrect 
                ? isDark 
                  ? 'border-green-500/30 bg-green-950/20 text-slate-200' 
                  : 'border-green-200 bg-green-50/50 text-slate-800'
                : isDark 
                  ? 'border-red-500/30 bg-red-950/20 text-slate-200' 
                  : 'border-red-200 bg-red-50/50 text-slate-800'
            }`}>
              <h3 className={`font-semibold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Câu {i + 1}: {q.questionText}</h3>
              <div className="space-y-2 mb-3">
                {q.options.map((opt: string, optIdx: number) => {
                  let styleClass = isDark ? 'border-[rgba(59,130,246,0.1)] opacity-60 text-slate-400' : 'border-slate-100 opacity-60 text-slate-500';
                  if (optIdx === q.correctOptionIndex) {
                    styleClass = isDark ? 'border-green-500/40 bg-green-950/40 text-green-400 font-semibold' : 'border-green-500 bg-green-100/60 text-green-700 font-semibold';
                  } else if (optIdx === answers[i] && !isCorrect) {
                    styleClass = isDark ? 'border-red-500/40 bg-red-950/40 text-red-400 line-through' : 'border-red-500 bg-red-100/60 text-red-700 line-through';
                  }
                  
                  return (
                    <div key={optIdx} className={`p-3 border rounded-lg ${styleClass}`}>
                      <span className="mr-2">{String.fromCharCode(65 + optIdx)}.</span> {opt}
                    </div>
                  );
                })}
              </div>
              {q.explanation && (
                <div className={`text-sm p-4 rounded-xl border ${isDark ? 'bg-slate-900/60 border-[rgba(59,130,246,0.15)] text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                  <span className="font-bold">Giải thích:</span> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {quizzes.length === 0 ? (
        <div className={`text-center py-10 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          <p>Chưa có bài tập nào cho khóa học này.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {quizzes.map(quiz => {
            const bestScore = history.filter(h => h.quizId._id === quiz._id || h.quizId === quiz._id).sort((a,b) => b.score - a.score)[0];
            return (
              <div key={quiz._id} className={`border rounded-xl p-5 flex justify-between items-center shadow-sm hover:shadow-md transition ${isDark ? 'border-[rgba(59,130,246,0.15)] bg-[rgba(15,23,42,0.6)]' : 'border-slate-200 bg-white'}`}>
                <div>
                  <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{quiz.title}</h3>
                  <div className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Điểm đỗ: {quiz.passingScore}% • {quiz.questions.length} câu hỏi</div>
                  {bestScore && (
                    <div className={`text-sm mt-2 font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Điểm cao nhất của bạn: <span className={bestScore.passed ? 'text-green-500 font-bold' : 'text-red-500 font-bold'}>{bestScore.score}% ({bestScore.passed ? 'Đạt' : 'Chưa đạt'})</span>
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => startQuiz(quiz._id)}
                  className="btn btn-outline text-sm px-5 py-2.5"
                >
                  Làm Bài
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuizTab;
