(
echo ================== PROJECT STRUCTURE ==================
echo.

echo 📦 ROOT FILES
dir /b /a-d | findstr /V /I "structure.txt tree.txt tsconfig.tsbuildinfo"
echo.

echo 📁 actions
tree actions /A /F | findstr /V "Folder PATH Volume serial"
echo.

echo 📁 app
tree app /A /F | findstr /V "Folder PATH Volume serial"
echo.

echo 📁 components
tree components /A /F | findstr /V "Folder PATH Volume serial"
echo.

echo 📁 hooks
tree hooks /A /F | findstr /V "Folder PATH Volume serial"
echo.

echo 📁 lib
tree lib /A /F | findstr /V "Folder PATH Volume serial"
echo.

echo 📁 prisma
tree prisma /A /F | findstr /V "Folder PATH Volume serial"
echo.

echo 📁 public
tree public /A /F | findstr /V "Folder PATH Volume serial"

) > structure.txt