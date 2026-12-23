object Main:
  def search(
      nums: Array[Int],
      target: Int,
      index: Int,
      seen: scala.collection.mutable.Map[Int, Int],
  ): Array[Int] =
    if index >= nums.length then Array.empty[Int]
    else
      val want = target - nums(index)
      seen.get(want) match
        case Some(j) => Array(j, index)
        case None =>
          seen(nums(index)) = index
          search(nums, target, index + 1, seen)

  def main(args: Array[String]): Unit =
    val seen = scala.collection.mutable.Map[Int, Int]()
    val result = search(Array(2, 7, 11, 15), 9, 0, seen)
    println(result.mkString(","))
