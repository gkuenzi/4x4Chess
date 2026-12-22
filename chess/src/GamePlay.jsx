import { useState, useEffect, useRef } from 'react'
import './gameplay.css'
import { BotAI, BOT_DIFFICULTY } from './botAI'
import lightGunslingerEmpty from './new-assets/sub-assets/light-outlaw-empty-Photoroom.png'
import darkGunslingerEmpty from './new-assets/sub-assets/dark-outlaw-empty-Photoroom.png'
import lightServant from './new-assets/sub-assets/light-servant-Photoroom.png'
import darkServant from './new-assets/sub-assets/dark-servant-Photoroom.png'
import lightAngelRisen from './new-assets/sub-assets/light-angel-risen-Photoroom.png'
import DarkAngelRisen from './new-assets/sub-assets/dark-angel-risen-Photoroom.png'
import lightDizzyBerserker from './new-assets/sub-assets/light-dizzy-berserker-Photoroom.png'
import darkDizzyBerserker from './new-assets/sub-assets/dark-dizzy-berserker-Photoroom.png'
import lightValkLogo from './new-assets/sub-assets/light-valk-logo.png'
import darkValkLogo from './new-assets/sub-assets/dark-valk-logo.png'
import lightSoul from './new-assets/sub-assets/light-soul-Photoroom.png'
import darkSoul from './new-assets/sub-assets/dark-soul-Photoroom.png'
import lightOni from './new-assets/sub-assets/light-oni-Photoroom.png'
import darkOni from './new-assets/sub-assets/dark-oni-Photoroom.png'
import lightMiner from './new-assets/sub-assets/light-miner-Photoroom.png'
import darkMiner from './new-assets/sub-assets/dark-miner-Photoroom.png'
import goldOre from './new-assets/sub-assets/GoldOre-Photoroom.png'
import lightOniLogo from './new-assets/sub-assets/light-oni-logo-Photoroom.png'
import darkOniLogo from './new-assets/sub-assets/dark-oni-logo-Photoroom.png'
import lightWendigo from './new-assets/sub-assets/light-wendigo-Photoroom.png'
import darkWendigo from './new-assets/sub-assets/dark-wendigo-Photoroom.png'
import jailCell from './assets/0special-pieces/jail-cell.png'
import deputyBadge from './assets/0special-pieces/deputy-badge.png'
import lightExplosion from './assets/0special-pieces/light-explosion.png'
import darkExplosion from './assets/0special-pieces/dark-explosion.png'

const BOARD_SIDE_WIDTH = 2
const BOARD_SIDE_HEIGHT = 7
const CENTER_SIZE = 5
const WENDIGO_TRANSFORM_COST = 7
const DRAGON_SHAPESHIFT_DURATION_TURNS = 5
const DRAGON_SHAPESHIFT_COOLDOWN_TURNS = 5



function GamePlay({ whiteDeck, blackDeck, whiteType, blackType, isMultiplayer = false, playerColor = null, wsRef = null, onLeaveGame = null, botDifficulty = null }) {

  const isBotGame = botDifficulty !== null
  const botColor = 'black'
  const bot = useRef(isBotGame ? new BotAI(botDifficulty === 'hard' ? BOT_DIFFICULTY.HARD : BOT_DIFFICULTY.NORMAL) : null).current

  const emptyGunslingerImages = {
    white: lightGunslingerEmpty,
    black: darkGunslingerEmpty,
  }


  const usesQueenMovement = (deckType) => deckType?.[0] === 'queen' || deckType?.[0] === 'novaQueen'
  const isWesternDeck = (color) => (color === 'white' ? whiteType : blackType)?.[0] === 'gunslinger'
  const isDemonsDeck = (color) => (color === 'white' ? whiteType : blackType)?.[0] === 'pluto'
  const getPieceDeckType = (piece) => piece?.shapeshiftForm?.sourceDeckType
    ?? (piece?.color === 'white' ? whiteType : blackType)
  const isDemonsPiece = (piece) => getPieceDeckType(piece)?.[0] === 'pluto'
  const isFeudalPiece = (piece) => piece?.pctype !== 'oni' && getPieceDeckType(piece)?.[2] === 'ninja'

  const getRoyalMvtype = (color) => {
    const deckType = color === 'white' ? whiteType : blackType
    return usesQueenMovement(deckType) ? 'queen' : 'titan'
  }

  const whiteBackRowOrder = usesQueenMovement(whiteType) ?
    ['rook', 'knight', 'bishop', 'queen', 'bishop', 'knight', 'rook'] :
    ['rook', 'knight', 'bishop', 'titan', 'bishop', 'knight', 'rook']

  const blackBackRowOrder = usesQueenMovement(blackType) ?
    ['rook', 'knight', 'bishop', 'queen', 'bishop', 'knight', 'rook'] :
    ['rook', 'knight', 'bishop', 'titan', 'bishop', 'knight', 'rook']


  const pieceImages = {
    white: {
      pawn: whiteDeck?.[4],
      rook: whiteDeck?.[3],
      knight: whiteDeck?.[1],
      bishop: whiteDeck?.[2],
      queen: whiteDeck?.[0],
      titan: whiteDeck?.[0],
      risen: lightAngelRisen,
    },
    black: {
      pawn: blackDeck?.[4],
      rook: blackDeck?.[3],
      knight: blackDeck?.[1],
      bishop: blackDeck?.[2],
      queen: blackDeck?.[0],
      titan: blackDeck?.[0],
      risen: DarkAngelRisen,
    },
  }


  const getDeckTypeMap = (types = []) => ({
    queen: types[0] ?? 'queen',
    titan: types[0] ?? 'queen',
    knight: types[1] ?? 'knight',
    bishop: types[2] ?? 'bishop',
    rook: types[3] ?? 'rook',
    pawn: types[4] ?? 'pawn',
    pawnette: types[4] ?? 'pawnette',
    droid: types[4] ?? 'droid',
    risen: 'risen',
  })

  const whiteDeckTypeMap = getDeckTypeMap(whiteType)
  const blackDeckTypeMap = getDeckTypeMap(blackType)

  const nextPieceId = useRef(1)
  const markOrderSequence = useRef(0)
  const pendingBeastRiderPawnReturns = useRef([])
  const getTileMarkColor = (mark) => (typeof mark === 'string' ? mark : mark?.color)
  const createTileMark = (color) => ({
    color,
    order: Date.now() * 1000 + markOrderSequence.current++,
  })

  const createPiece = (color, mvtype) => ({
    id: nextPieceId.current++,
    color,
    mvtype,
    pctype: (color === 'white' ? whiteDeckTypeMap : blackDeckTypeMap)[mvtype] ?? mvtype,
    image: pieceImages[color][mvtype],
    ammo: (color === 'white' ? whiteDeckTypeMap : blackDeckTypeMap)[mvtype] === 'gunslinger' ? 1 : null,
  })
  const createServantPiece = (color, direction, ownerPlutoId) => ({
    id: nextPieceId.current++,
    color,
    mvtype: 'servant',
    pctype: 'servant',
    image: color === 'white' ? lightServant : darkServant,
    servantDirection: direction,
    ownerPlutoId,
  })
  const [currentTurn, setCurrentTurn] = useState('white')
  const [selected, setSelected] = useState(null)
  const [specialMode, setSpecialMode] = useState(null)
  const [isInspectingEnemyPiece, setIsInspectingEnemyPiece] = useState(false)
  const [remainingTime, setRemainingTime] = useState(60)
  const [gameOver, setGameOver] = useState(false)
  const [gameOverMessage, setGameOverMessage] = useState('')
  const [strikes, setStrikes] = useState({ white: 0, black: 0 })
  const [cupidLinks, setCupidLinks] = useState({})
  const [cupidSelectionPairs, setCupidSelectionPairs] = useState({})
  const [cupidSelections, setCupidSelections] = useState([])
  const [fallenPiecesByColor, setFallenPiecesByColor] = useState({ white: [], black: [] })
  const [angelReviveAttemptsByColor, setAngelReviveAttemptsByColor] = useState({ white: 0, black: 0 })
  const [airstrikeDisplayTiles, setAirstrikeDisplayTiles] = useState([])
  const [airstrikeTeam, setAirstrikeTeam] = useState(null)
  const [novaQueenStrikesLeft, setNovaQueenStrikesLeft] = useState({})
  const [novaQueenTargetIndex, setNovaQueenTargetIndex] = useState(null)
  const [plutoDeploymentsByColor, setPlutoDeploymentsByColor] = useState({ white: 0, black: 0 })
  const [totalDeathCount, setTotalDeathCount] = useState(0)
  const [dizzyBerserkerTurns, setDizzyBerserkerTurns] = useState({})
  const [valkyrieMarks, setValkyrieMarks] = useState({})
  const [soulTiles, setSoulTiles] = useState({})
  const [oniLogos, setOniLogos] = useState({})
  const [scientistCooldowns, setScientistCooldowns] = useState({})
  const [scientistTeamTurns, setScientistTeamTurns] = useState({ white: 0, black: 0 })
  const [sheriffCooldowns, setSheriffCooldowns] = useState({})
  const [westernGoldByColor, setWesternGoldByColor] = useState({ white: 0, black: 0 })
  const [minerMiningTurnById, setMinerMiningTurnById] = useState({})
  const [mineReward, setMineReward] = useState(null)
  const [isWendigoTransforming, setIsWendigoTransforming] = useState(false)
  const [cupidCooldowns, setCupidCooldowns] = useState({})
  const [turnCount, setTurnCount] = useState(0)
  const [topPieces, setTopPieces] = useState(() => {
    const pieces = []
    whiteBackRowOrder.forEach((mvtype) => {
      pieces.push(createPiece('white', mvtype))
      pieces.push(createPiece('white', 'pawn'))
    })
    return pieces
  })
  const [bottomPieces, setBottomPieces] = useState(() => {
    const pieces = []
    blackBackRowOrder.forEach((mvtype) => {
      pieces.push(createPiece('black', 'pawn'))
      pieces.push(createPiece('black', mvtype))
    })
    return pieces
  })
  const [centerPieces, setCenterPieces] = useState(() =>
    Array.from({ length: CENTER_SIZE * CENTER_SIZE }, () => null)
  )
  const [oniBlockedMarks, setOniBlockedMarks] = useState({})

  function isSpecial(piece) {
    // Define which pieces are considered special for movement purposes
    const specialPieces = ['pluto', 'bomber', 'cupid', 'angel', 'gunslinger', 'sheriff', 'dragon', 'berserker', 'beastrider', 'novaQueen', 'scientist', 'valkyrie', 'detonator', 'oni', 'miner']
    return specialPieces.includes(piece)
  }

  useEffect(() => {
    // if (specialMode) {
    //   console.log('In Special Mode')
    // } else console.log('Special Mode cancelled')
  }, [specialMode])

  useEffect(() => {
    document.body.classList.remove('turn-white', 'turn-black')
    document.body.classList.add(currentTurn === 'white' ? 'turn-white' : 'turn-black')
  }, [currentTurn])

  const pieceValues = {
    pawn: 1,
    knight: 3,
    bishop: 3,
    rook: 5,
    queen: 9,
    titan: 9,
  }

  const getPiece = (region, index) => {
    if (region === 'top') return topPieces[index]
    if (region === 'bottom') return bottomPieces[index]
    return centerPieces[index]
  }

  const getTeamMaterial = (color) => {
    const sidePieces = color === 'white' ? topPieces : bottomPieces
    const teamSidePieces = sidePieces.filter(Boolean)
    const teamCenterPieces = centerPieces.filter((piece) => piece?.color === color)
    return [...teamSidePieces, ...teamCenterPieces].reduce(
      (sum, piece) => sum + (pieceValues[piece.mvtype] ?? 0),
      0
    )
  }

  const formatMaterialDiff = (value) => {
    if (value > 0) return `+${value}`
    if (value < 0) return `-${Math.abs(value)}`
    return '0'
  }

  const getPlayerHeader = (color, label, material, diff) => (
    <div className={`player-score-row player-${color}`}>
      <span className="player-name">{label}</span>
      <span className="player-strikes">
        {'❌'.repeat(strikes[color])}
      </span>
      <span className="player-material">
        {material} ({formatMaterialDiff(diff)})
      </span>
      {isWesternDeck(color) && (
        <span className="player-gold">
          <img src={goldOre} alt="Gold ore" />
          <span>{westernGoldByColor[color]}</span>
        </span>
      )}
    </div>
  )

    const queueRemovedBeastRiderPawnReturns = (previousCenterPieces, nextCenterPieces) => {
    const nextCenterPieceIds = new Set(
      nextCenterPieces
        .filter(Boolean)
        .map((piece) => piece.id),
    )

    previousCenterPieces.forEach((piece) => {
      if (piece?.pctype === 'beastrider' && !nextCenterPieceIds.has(piece.id)) {
        returnBeastRiderAsPawnToHand(piece)
      }
    })
  }

  const setPiece = (region, index, piece) => {
    if (region === 'top') {
      setTopPieces((previous) => {
        const next = [...previous]
        next[index] = piece
        return next
      })
      return
    }

    if (region === 'bottom') {
      setBottomPieces((previous) => {
        const next = [...previous]
        next[index] = piece
        return next
      })
      return
    }

    if (oniBlockedMarks[index] !== undefined && oniBlockedMarks[index] !== piece?.id) {
      setOniBlockedMarks((previous) => {
        if (previous[index] === undefined) return previous
        const next = { ...previous }
        delete next[index]
        return next
      })
    }

    setCenterPieces((previous) => {
      const next = [...previous]
      next[index] = piece
      queueRemovedBeastRiderPawnReturns(previous, next)
      return next
    })
  }

  const clearPiece = (region, index) => {
    setPiece(region, index, null)
  }

  const removeServantsForPluto = (plutoId) => {
    setCenterPieces((previous) => {
      const next = previous.map((piece) => (
        piece?.pctype === 'servant' && piece.ownerPlutoId === plutoId ? null : piece
      ))
      queueRemovedBeastRiderPawnReturns(previous, next)
      return next
    })
  }

  const plutoHasActiveServant = (plutoId) => {
    const plutoPiece = centerPieces.find((piece) => piece?.id === plutoId)
    const sourceId = plutoPiece?.shapeshiftForm?.targetPieceId
    return centerPieces.some((boardPiece) =>
      boardPiece?.pctype === 'servant'
      && (boardPiece.ownerPlutoId === plutoId || boardPiece.ownerPlutoId === sourceId),
    )
  }

  const isSameLineOrDiagonal = (fromIndex, toIndex) => {
    const fromRow = Math.floor(fromIndex / CENTER_SIZE)
    const fromCol = fromIndex % CENTER_SIZE
    const toRow = Math.floor(toIndex / CENTER_SIZE)
    const toCol = toIndex % CENTER_SIZE
    const rowDistance = Math.abs(fromRow - toRow)
    const columnDistance = Math.abs(fromCol - toCol)
    const isSameRow = fromRow === toRow
    const isSameColumn = fromCol === toCol
    const isDiagonal = rowDistance === columnDistance

    return isSameRow || isSameColumn || isDiagonal
  }

  const isScientistOnCooldown = (piece) => {
    if (!piece) return false
    const record = scientistCooldowns[piece.id]
    if (!record) return false
    const team = piece.color
    const teamTurnsNow = scientistTeamTurns[team] ?? 0
    return teamTurnsNow - (record.teamTurnCountAtUse ?? 0) < 5
  }

  const getScientistCooldownTurnsRemaining = (piece) => {
    if (!piece) return 0
    const record = scientistCooldowns[piece.id]
    if (!record) return 0
    const team = piece.color
    const teamTurnsNow = scientistTeamTurns[team] ?? 0
    return Math.max(0, 5 - (teamTurnsNow - (record.teamTurnCountAtUse ?? 0)))
  }

  const isShapeshiftedDragon = (piece) => Boolean(piece?.shapeshiftForm)

  const getDragonCooldownTurnsRemaining = (piece) => {
    if (!piece || piece.dragonCooldownStartedAtTeamTurn === undefined) return 0
    const completedTurns = (scientistTeamTurns[piece.color] ?? 0) - piece.dragonCooldownStartedAtTeamTurn
    return Math.max(0, DRAGON_SHAPESHIFT_COOLDOWN_TURNS - completedTurns)
  }

  const isDragonOnCooldown = (piece) => getDragonCooldownTurnsRemaining(piece) > 0

  const restoreDragonForm = (piece, cooldownStartedAtTeamTurn) => {
    if (!piece?.shapeshiftForm) return piece
    const restoredPiece = {
      ...piece,
      ...piece.shapeshiftForm.original,
      dragonCooldownStartedAtTeamTurn: cooldownStartedAtTeamTurn,
    }
    delete restoredPiece.shapeshiftForm
    return restoredPiece
  }

  const getSheriffCooldownRotationsRemaining = (piece) => {
    const record = sheriffCooldowns[piece?.id]
    if (!record) return 0
    const completedTurns = Math.max(0, turnCount - (record.turnCountAtUnlock ?? turnCount))
    return Math.max(0, 1 - Math.floor(completedTurns / 2))
  }

  const isSheriffOnCooldown = (piece) => getSheriffCooldownRotationsRemaining(piece) > 0

  const hasActiveSheriffLock = (sheriffPiece) => {
    const sheriffIds = new Set(
      [sheriffPiece?.id, sheriffPiece?.shapeshiftForm?.targetPieceId]
        .filter((id) => id !== undefined && id !== null),
    )
    return centerPieces.some((piece) => (
      piece?.lockedBySheriffId != null && sheriffIds.has(piece.lockedBySheriffId)
    ))
  }

  const getCupidCooldownRotationsRemaining = (piece) => {
    const record = cupidCooldowns[piece?.id]
    if (!record) return 0
    const completedTurns = Math.max(0, turnCount - (record.turnCountAtBreak ?? turnCount))
    return Math.max(0, 5 - Math.floor(completedTurns / 2))
  }

  const isCupidOnCooldown = (piece) => getCupidCooldownRotationsRemaining(piece) > 0

  const cupidHasActiveLink = (cupidPiece) => {
    if (!cupidPiece) return false
    const linkPair = cupidSelectionPairs[cupidPiece.id] ?? []
    if (linkPair.length !== 2) return false

    const [leftId, rightId] = linkPair

    // Both linked targets must still be on the board
    const leftOnBoard = centerPieces.some((p) => p?.id === leftId)
    const rightOnBoard = centerPieces.some((p) => p?.id === rightId)
    if (!leftOnBoard || !rightOnBoard) return false

    // Verify the two targets are actually linked to each other in the cupidLinks map
    const leftLinks = cupidLinks[leftId] ?? []
    return leftLinks.includes(rightId)
  }

  const startCupidCooldownForBrokenLink = (brokenPiece) => {
    Object.entries(cupidSelectionPairs).forEach(([cupidId, linkedIds]) => {
      if (Number(cupidId) !== brokenPiece.id && !linkedIds.includes(brokenPiece.id)) return
      const cupidPiece = centerPieces.find((piece) => piece?.id === Number(cupidId))
        ?? (brokenPiece.id === Number(cupidId) ? brokenPiece : null)
      if (!cupidHasActiveLink(cupidPiece)) return

      setCupidCooldowns((previous) => ({
        ...previous,
        [cupidId]: { turnCountAtBreak: turnCount + 1 },
      }))
    })
  }

  const isScientistScrambleTargetActive = (targetPiece) => {
    if (!targetPiece) return false
    if (isShapeshiftedDragon(targetPiece)) return true

    if (targetPiece.pctype === 'gunslinger') {
      return targetPiece.ammo > 0
    }

    if (targetPiece.pctype === 'sheriff') {
      return hasActiveSheriffLock(targetPiece)
    }

    if (targetPiece.pctype === 'cupid') {
      return cupidHasActiveLink(targetPiece)
    }

    if (targetPiece.pctype === 'pluto') {
      return plutoHasActiveServant(targetPiece.id)
    }

    if (targetPiece.pctype === 'valkyrie') {
      return valkyrieMarks[targetPiece.id] !== undefined
    }

    return false
  }

  const getScientistScrambleTargets = (scientistPiece, originIndex) => {
    if (!scientistPiece || isScientistOnCooldown(scientistPiece)) return []

    return centerPieces
      .map((targetPiece, targetIndex) => ({ targetPiece, targetIndex }))
      .filter(({ targetPiece, targetIndex }) =>
        targetPiece
        && targetPiece.color !== scientistPiece.color
        && isSameLineOrDiagonal(originIndex, targetIndex)
        && isScientistScrambleTargetActive(targetPiece)
      )
      .map(({ targetIndex }) => targetIndex)
  }

  const scrambleScientistTarget = (scientistPiece, targetPiece, targetIndex) => {
    if (!scientistPiece || !targetPiece) return false

    if (isShapeshiftedDragon(targetPiece)) {
      clearShapeshiftAbilityState(targetPiece)
      setPiece(
        'center',
        targetIndex,
        restoreDragonForm(targetPiece, scientistTeamTurns[targetPiece.color] ?? 0),
      )
      return true
    }

    if (targetPiece.pctype === 'gunslinger') {
      setPiece('center', targetIndex, {
        ...targetPiece,
        ammo: 0,
      })
      return true
    }

    if (targetPiece.pctype === 'sheriff') {
      unlockPieceLockedBySheriff(targetPiece.id)
      setPiece('center', targetIndex, {
        ...targetPiece,
        hasDeputyBadge: false,
      })
      return true
    }

    if (targetPiece.pctype === 'cupid') {
      startCupidCooldownForBrokenLink(targetPiece)
      setCupidLinks((previous) => {
        const withoutSourceLinks = removeAllCupidLinksForSource(previous, targetPiece.id)
        return removeCupidSelectionPairLinks(withoutSourceLinks, cupidSelectionPairs[targetPiece.id])
      })
      setCupidSelectionPairs((previous) => {
        const next = { ...previous }
        delete next[targetPiece.id]
        return next
      })
      setCupidSelections([])
      return true
    }

    if (targetPiece.pctype === 'pluto') {
      removeServantsForPluto(targetPiece.id)
      return true
    }

    if (targetPiece.pctype === 'valkyrie') {
      setValkyrieMarks((previous) => {
        const next = { ...previous }
        delete next[targetPiece.id]
        return next
      })
      return true
    }

    return false
  }

  const unlockPieceLockedBySheriff = (sheriffId) => {
    const sheriffPiece = centerPieces.find((piece) => piece?.id === sheriffId)
    if (sheriffPiece && hasActiveSheriffLock(sheriffPiece)) {
      setSheriffCooldowns((previous) => ({
        ...previous,
        [sheriffId]: { turnCountAtUnlock: turnCount + 1 },
      }))
    }

    const sheriff = centerPieces.find((piece) => piece?.id === sheriffId)
    const sheriffIds = new Set(
      [sheriffId, sheriff?.shapeshiftForm?.targetPieceId].filter((id) => id !== undefined && id !== null),
    )
    const unlock = (piece) => (sheriffIds.has(piece?.lockedBySheriffId) ? {
      ...piece,
      isLocked: false,
      lockedBySheriffId: null,
    } : piece)

    setTopPieces((previous) => previous.map(unlock))
    setBottomPieces((previous) => previous.map(unlock))
    setCenterPieces((previous) => previous.map(unlock))
  }

  const recordFallenPiece = (piece) => {
    if (!piece || piece.hasBeenRevived) return

    setFallenPiecesByColor((previous) => ({
      ...previous,
      [piece.color]: [...(previous?.[piece.color] ?? []), piece],
    }))
  }

  const addPieceToHand = (color, pieceToAdd) => {
    if (!pieceToAdd) return

    const updateHand = (previous) => {
      const emptySideIndex = previous.findIndex((piece) => !piece)
      if (emptySideIndex === -1) return previous

      const next = [...previous]
      next[emptySideIndex] = pieceToAdd
      return next
    }

    if (color === 'white') {
      setTopPieces(updateHand)
      return
    }

    setBottomPieces(updateHand)
  }

  const returnBeastRiderAsPawnToHand = (piece) => {
    if (piece?.pctype !== 'beastrider') return

    const alreadyQueued = pendingBeastRiderPawnReturns.current.some(
      (queuedPiece) => queuedPiece.id === piece.id && queuedPiece.color === piece.color,
    )

    if (alreadyQueued) return

    pendingBeastRiderPawnReturns.current.push({ id: piece.id, color: piece.color })
  }

  useEffect(() => {
    if (pendingBeastRiderPawnReturns.current.length === 0) return

    const pendingReturns = pendingBeastRiderPawnReturns.current
    pendingBeastRiderPawnReturns.current = []

    pendingReturns.forEach(({ color }) => {
      addPieceToHand(color, createPiece(color, 'pawn'))
    })
  })

  const addCupidLink = (links, leftId, rightId) => {
    const next = { ...links }
    const leftLinks = new Set(next[leftId] ?? [])
    const rightLinks = new Set(next[rightId] ?? [])
    leftLinks.add(rightId)
    rightLinks.add(leftId)
    next[leftId] = [...leftLinks]
    next[rightId] = [...rightLinks]
    return next
  }

  const getCupidLinksWithNewPair = (links, leftId, rightId) => {
    const next = addCupidLink(links, leftId, rightId)
    const visited = new Set([leftId])
    const queue = [leftId]

    while (queue.length > 0) {
      const currentId = queue.shift()
      const linkedIds = next[currentId] ?? []

      linkedIds.forEach((linkedId) => {
        if (visited.has(linkedId)) return
        visited.add(linkedId)
        queue.push(linkedId)
      })
    }

    return { nextLinks: next, linkedIds: [...visited] }
  }

  const findCupidIdLinkingTarget = (targetId, color, exceptCupidId = null) => {
    const centerCupid = centerPieces.find((piece) =>
      piece?.pctype === 'cupid'
      && piece?.color === color
      && piece?.id !== exceptCupidId
      && (cupidSelectionPairs[piece.id] ?? []).includes(targetId))

    return centerCupid?.id ?? null
  }


  const removeCupidLink = (links, leftId, rightId) => {
    const next = { ...links }

    const leftLinks = (next[leftId] ?? []).filter((id) => id !== rightId)
    const rightLinks = (next[rightId] ?? []).filter((id) => id !== leftId)

    if (leftLinks.length === 0) {
      delete next[leftId]
    } else {
      next[leftId] = leftLinks
    }

    if (rightLinks.length === 0) {
      delete next[rightId]
    } else {
      next[rightId] = rightLinks
    }

    return next
  }

  const removeAllCupidLinksForSource = (links, sourceId) => {
    const next = { ...links }
    const linkedIds = next[sourceId] ?? []

    linkedIds.forEach((linkedId) => {
      const updatedLinks = (next[linkedId] ?? []).filter((id) => id !== sourceId)
      if (updatedLinks.length === 0) {
        delete next[linkedId]
      } else {
        next[linkedId] = updatedLinks
      }
    })

    delete next[sourceId]
    return next
  }

  const removeCupidSelectionPairLinks = (links, selectionPair = []) => {
    if (selectionPair.length < 2) return links
    const [leftId, rightId] = selectionPair
    return removeCupidLink(links, leftId, rightId)
  }

  const getCupidLinkedIds = (sourceId) => {
    if (!sourceId) return []

    const visited = new Set([sourceId])
    const queue = [sourceId]

    while (queue.length > 0) {
      const currentId = queue.shift()
      const linkedIds = cupidLinks[currentId] ?? []

      linkedIds.forEach((linkedId) => {
        if (visited.has(linkedId)) return
        visited.add(linkedId)
        queue.push(linkedId)
      })
    }

    visited.delete(sourceId)
    return [...visited]
  }

  const copyShapeshiftAbilityState = (sourcePiece, dragonPiece) => {
    const sourceId = sourcePiece.id
    const dragonId = dragonPiece.id
    const copyEntry = (previous) => {
      const next = { ...previous }
      if (Object.hasOwn(previous, sourceId)) next[dragonId] = previous[sourceId]
      else delete next[dragonId]
      return next
    }

    setSheriffCooldowns(copyEntry)
    setCupidCooldowns(copyEntry)
    setCupidSelectionPairs(copyEntry)
    setValkyrieMarks(copyEntry)
    setNovaQueenStrikesLeft(copyEntry)
    setDizzyBerserkerTurns(copyEntry)
    setScientistCooldowns((previous) => {
      const next = copyEntry(previous)
      const sourceRecord = previous[sourceId]
      if (!sourceRecord) return next
      const usedTurns = (scientistTeamTurns[sourcePiece.color] ?? 0) - (sourceRecord.teamTurnCountAtUse ?? 0)
      next[dragonId] = {
        ...sourceRecord,
        team: dragonPiece.color,
        teamTurnCountAtUse: (scientistTeamTurns[dragonPiece.color] ?? 0) - usedTurns,
      }
      return next
    })
    setCupidLinks((previous) => {
      const next = { ...previous }
      const sourceLinks = previous[sourceId] ?? []
      sourceLinks.forEach((linkedId) => {
        next[linkedId] = [...new Set([...(next[linkedId] ?? []), dragonId])]
      })
      if (sourceLinks.length > 0) next[dragonId] = [...sourceLinks]
      else delete next[dragonId]
      return next
    })
  }

  const clearShapeshiftAbilityState = (piece) => {
    if (!isShapeshiftedDragon(piece)) return
    const dragonId = piece.id
    const activePair = cupidSelectionPairs[dragonId] ?? []
    const inheritedPair = piece.shapeshiftForm.copiedCupidPair ?? []
    const pairIsInherited = activePair.length === 2
      && inheritedPair.length === 2
      && (
        (activePair[0] === inheritedPair[0] && activePair[1] === inheritedPair[1])
        || (activePair[0] === inheritedPair[1] && activePair[1] === inheritedPair[0])
      )
    const removeEntry = (previous) => {
      const next = { ...previous }
      delete next[dragonId]
      return next
    }

    if (activePair.length === 2 && !pairIsInherited) {
      setCupidLinks((previous) => removeCupidSelectionPairLinks(previous, activePair))
    }
    setSheriffCooldowns(removeEntry)
    setCupidCooldowns(removeEntry)
    setCupidSelectionPairs(removeEntry)
    setValkyrieMarks(removeEntry)
    setNovaQueenStrikesLeft(removeEntry)
    setDizzyBerserkerTurns(removeEntry)
    setScientistCooldowns(removeEntry)
    setCupidSelections([])
    setCupidLinks((previous) => {
      const next = { ...previous }
      ;(next[dragonId] ?? []).forEach((linkedId) => {
        next[linkedId] = (next[linkedId] ?? []).filter((id) => id !== dragonId)
        if (next[linkedId].length === 0) delete next[linkedId]
      })
      delete next[dragonId]
      return next
    })
  }

  const clearPieceWithEffects = (region, index, options = {}) => {
    const { skipLinkedKill = false, fallenPieceOverride = null, killerPiece = null } = options
    const piece = getPiece(region, index)
    if (!piece) return
    if (piece.isImmortal) return

    if (piece.lockedBySheriffId) {
      unlockPieceLockedBySheriff(piece.lockedBySheriffId)
    }

    if (piece.pctype === 'cupid' || Object.values(cupidSelectionPairs).some((pair) => pair.includes(piece.id))) {
      startCupidCooldownForBrokenLink(piece)
    }

    if (piece?.pctype === 'sheriff') {
      unlockPieceLockedBySheriff(piece.id)
    }

    removeServantsForPluto(piece.id)

    if (piece?.pctype === 'valkyrie') {
      setValkyrieMarks((previous) => {
        const next = { ...previous }
        delete next[piece.id]
        return next
      })
    }

    if (piece?.pctype === 'cupid' && !isShapeshiftedDragon(piece)) {
      const selectionPair = cupidSelectionPairs[piece.id] ?? []
      setCupidLinks((previous) => {
        const withoutSourceLinks = removeAllCupidLinksForSource(previous, piece.id)
        return removeCupidSelectionPairLinks(withoutSourceLinks, selectionPair)
      })
      setCupidSelectionPairs((previous) => {
        const next = { ...previous }
        delete next[piece.id]
        return next
      })
      setCupidSelections([])
    }

    if (!skipLinkedKill) {
      const linkedTargetIds = getCupidLinkedIds(piece.id)
      linkedTargetIds.forEach((linkedTargetId) => {
        const linkedTarget = centerPieces
          .map((targetPiece, targetIndex) => ({ targetPiece, targetIndex }))
          .find(({ targetPiece }) => targetPiece?.id === linkedTargetId)

        if (linkedTarget) {
          clearPieceWithEffects('center', linkedTarget.targetIndex, { skipLinkedKill: true })
        }
      })
    }

    if (isShapeshiftedDragon(piece)) {
      clearShapeshiftAbilityState(piece)
    }

    recordFallenPiece(fallenPieceOverride ?? piece)

    if (piece.pctype !== 'servant') {
      setTotalDeathCount((prev) => prev + 1)
      if (region === 'center') {
        const killerColor = piece.color === 'white' ? 'black' : 'white'
        if (killerPiece ? isDemonsPiece(killerPiece) : isDemonsDeck(killerColor)) {
          const killerHand = killerColor === 'white' ? topPieces : bottomPieces
          if (killerHand.some((p) => p?.pctype === 'bishop')) {
            const soulMark = createTileMark(piece.color)
            setSoulTiles((prev) => ({ ...prev, [index]: soulMark }))
          }
        }
        if (isFeudalPiece(piece)) {
          setOniLogos((prev) => {
            const existingColor = getTileMarkColor(prev[index])
            if (existingColor !== undefined && existingColor !== piece.color) {
              const next = { ...prev }
              delete next[index]
              return next
            }
            if (existingColor !== undefined) return prev
            return { ...prev, [index]: createTileMark(piece.color) }
          })
          const existingOniColor = getTileMarkColor(oniLogos[index])
          if (killerPiece && (existingOniColor === undefined || existingOniColor === piece.color)) {
            setOniBlockedMarks((prev) => ({ ...prev, [index]: killerPiece.id }))
          }
        }
      }
    }

    returnBeastRiderAsPawnToHand(piece)

    clearPiece(region, index)
  }

  const switchTurn = () => {
    setCupidSelections([])
    const completedTeamTurnCount = (scientistTeamTurns[currentTurn] ?? 0) + 1
    centerPieces.forEach((piece) => {
      if (
        piece?.shapeshiftForm
        && piece.color === currentTurn
        && completedTeamTurnCount - piece.shapeshiftForm.startedAtTeamTurn >= DRAGON_SHAPESHIFT_DURATION_TURNS
      ) {
        clearShapeshiftAbilityState(piece)
      }
    })
    // increment the count of completed turns for the team that just finished
    setScientistTeamTurns((prev) => ({
      ...prev,
      [currentTurn]: (prev[currentTurn] ?? 0) + 1,
    }))
    const nextTurn = currentTurn === 'white' ? 'black' : 'white'
    setCurrentTurn(nextTurn)
    setRemainingTime(60)
    setSelected(null)
    setSpecialMode(false)

    // Update dizzy state and clear expired dizzy berserkers
    setCenterPieces((previous) => {
      const next = [...previous]
      const nextTurnCount = turnCount + 1

      next.forEach((piece, index) => {
        if (
          piece?.shapeshiftForm
          && piece.color === currentTurn
          && completedTeamTurnCount - piece.shapeshiftForm.startedAtTeamTurn >= DRAGON_SHAPESHIFT_DURATION_TURNS
        ) {
          next[index] = restoreDragonForm(piece, completedTeamTurnCount)
          return
        }

        if (piece?.pctype === 'berserker' && piece?.isDizzy) {
          const dizzyTurnWhen = dizzyBerserkerTurns[piece.id]
          // Clear dizzy if 3 or more turns have passed since becoming dizzy
          if (dizzyTurnWhen !== undefined && nextTurnCount - dizzyTurnWhen >= 3) {
            next[index] = { ...piece, isDizzy: false }
          }
        }
      })
      queueRemovedBeastRiderPawnReturns(previous, next)
      return next
    })

    // Clean up old dizzy records
    setDizzyBerserkerTurns((prev) => {
      const next = { ...prev }
      Object.keys(next).forEach((berserkerId) => {
        const turnWhen = next[berserkerId]
        if (turnCount - turnWhen >= 3) {
          delete next[berserkerId]
        }
      })
      return next
    })

    setTurnCount((previous) => previous + 1)
  }

  const toggleTurn = () => {
    setCenterPieces((previous) => {
      const next = [...previous]
      const plannedMoves = []

      // Servants move at the end of the opposing team's turn.
      previous.forEach((piece, originIndex) => {
        if (
          !piece
          || piece.pctype !== 'servant'
          || !piece.servantDirection
          || piece.color === currentTurn
        ) {
          return
        }

        const originRow = Math.floor(originIndex / CENTER_SIZE)
        const originCol = originIndex % CENTER_SIZE
        const targetRow = originRow + piece.servantDirection.dr
        const targetCol = originCol + piece.servantDirection.dc
        if (targetRow < 0 || targetRow >= CENTER_SIZE || targetCol < 0 || targetCol >= CENTER_SIZE) {
          next[originIndex] = null
          return
        }
        const targetIndex = targetRow * CENTER_SIZE + targetCol
        plannedMoves.push({ originIndex, targetIndex, piece })
      })

      const targetCounts = plannedMoves.reduce((counts, move) => {
        counts[move.targetIndex] = (counts[move.targetIndex] ?? 0) + 1
        return counts
      }, {})

      plannedMoves.forEach(({ originIndex, targetIndex, piece }) => {
        // If two servants try to move to the same tile, both die
        if (targetCounts[targetIndex] > 1) {

          next[originIndex] = null
          return
        }
        const targetPiece = previous[targetIndex]
        if (targetPiece?.color === piece.color) {
          next[originIndex] = null
          return
        }
        if (targetPiece?.isLocked) return

        // If servant captures an enemy piece, both servant and enemy piece die
        if (targetPiece?.color && targetPiece.color !== piece.color) {
          if (
            targetPiece.pctype === 'cupid'
            || Object.values(cupidSelectionPairs).some((pair) => pair.includes(targetPiece.id))
          ) {
            startCupidCooldownForBrokenLink(targetPiece)
          }
          if (targetPiece.pctype === 'cupid' && !isShapeshiftedDragon(targetPiece)) {
            const selectionPair = cupidSelectionPairs[targetPiece.id] ?? []
            setCupidLinks((previousLinks) => removeCupidSelectionPairLinks(
              removeAllCupidLinksForSource(previousLinks, targetPiece.id),
              selectionPair,
            ))
            setCupidSelectionPairs((previousPairs) => {
              const nextPairs = { ...previousPairs }
              delete nextPairs[targetPiece.id]
              return nextPairs
            })
            setCupidSelections([])
          }
          returnBeastRiderAsPawnToHand(targetPiece)
          next[originIndex] = null
          next[targetIndex] = null
          if (targetPiece.pctype !== 'servant') {
            setTotalDeathCount((prev) => prev + 1)
            const servantOwner = centerPieces.find((owner) => owner?.id === piece.ownerPlutoId)
            const killerColor = targetPiece.color === 'white' ? 'black' : 'white'
            if (servantOwner ? isDemonsPiece(servantOwner) : isDemonsDeck(killerColor)) {
              const killerHand = killerColor === 'white' ? topPieces : bottomPieces
              if (killerHand.some((p) => p?.pctype === 'bishop')) {
                const soulMark = createTileMark(targetPiece.color)
                setSoulTiles((prev) => ({ ...prev, [targetIndex]: soulMark }))
              }
            }
            if (isFeudalPiece(targetPiece)) {
              setOniLogos((prev) => {
                const existingColor = getTileMarkColor(prev[targetIndex])
                if (existingColor !== undefined && existingColor !== targetPiece.color) {
                  const next = { ...prev }
                  delete next[targetIndex]
                  return next
                }
                if (existingColor !== undefined) return prev
                return { ...prev, [targetIndex]: createTileMark(targetPiece.color) }
              })
            }
          }
          return
        }

        next[originIndex] = null
        next[targetIndex] = piece
      })
      queueRemovedBeastRiderPawnReturns(previous, next)
      return next
    })
    switchTurn()
  }

  const canSelect = (piece) => piece && piece.color === currentTurn && !piece.isDizzy
  const canInspectAbilityPiece = (piece, region) => Boolean(
    piece
    && region === 'center'
    && (isSpecial(piece.pctype) || isShapeshiftedDragon(piece)
      || (piece.pctype === 'bishop' && isDemonsPiece(piece))),
  )

  const getTeamPieces = (color) => {
    const sidePieces = color === 'white' ? topPieces : bottomPieces
    const sideRegion = color === 'white' ? 'top' : 'bottom'

    const teamSidePieces = sidePieces
      .map((piece, index) => (piece ? { piece, region: sideRegion, index } : null))
      .filter(Boolean)

    const teamCenterPieces = centerPieces
      .map((piece, index) => (piece?.color === color ? { piece, region: 'center', index } : null))
      .filter(Boolean)

    return [...teamSidePieces, ...teamCenterPieces]
  }

  const playerHasAnyMoves = (color) =>
    getTeamPieces(color).some(({ piece, region, index }) =>
      getValidMoves(piece, region, index, region === 'center' ? CENTER_SIZE : BOARD_SIDE_WIDTH).length > 0
      || (region === 'center'
        && piece.pctype === 'bishop'
        && isDemonsPiece(piece)
        && getValidSpecialMoves(piece, region, index, CENTER_SIZE).length > 0)
    )

  const evaluateGameStatus = () => {
    const teamPieces = getTeamPieces(currentTurn)
    if (teamPieces.length === 0) {
      return {
        over: true,
        message: `Game over — ${currentTurn.charAt(0).toUpperCase() + currentTurn.slice(1)} has no pieces left.`,
      }
    }

    if (!playerHasAnyMoves(currentTurn)) {
      return {
        over: true,
        message: `Game over — ${currentTurn.charAt(0).toUpperCase() + currentTurn.slice(1)} has no legal moves.`,
      }
    }

    return { over: false, message: '' }
  }

  const activateSelection = (region, index) => {
    if (selected && selected.region === region && selected.index === index) {
      const selectedPiece = getPiece(region, index)

      if (specialMode) {
        setSpecialMode(false)
        setIsInspectingEnemyPiece(false)
        setNovaQueenTargetIndex(null)
        setSelected(null)
        return
      }

      if (isSpecial(selectedPiece?.pctype)
        || (selectedPiece?.pctype === 'bishop' && isDemonsPiece(selectedPiece))
        || isShapeshiftedDragon(selectedPiece)
      ) {
        if (region === 'center' && !selectedPiece?.isLocked
          && !(selectedPiece?.pctype === 'scientist' && isScientistOnCooldown(selectedPiece))) {
          setSpecialMode(true)
        } else {
          setSelected(null)
        }
      } else {
        setSelected(null)
      }
    } else {
      if (specialMode) {
        setSpecialMode(false)
        setNovaQueenTargetIndex(null)
      }
      setSelected({ region, index })
    }
  }

  const getNovaQueenAreaIndexes = (anchorIndex) => {
    if (anchorIndex === null || anchorIndex === undefined) return []

    const anchorRow = Math.floor(anchorIndex / CENTER_SIZE)
    const anchorCol = anchorIndex % CENTER_SIZE
    const startRow = Math.min(Math.max(anchorRow - 1, 0), CENTER_SIZE - 3)
    const startCol = Math.min(Math.max(anchorCol - 1, 0), CENTER_SIZE - 3)
    const areaIndexes = []

    for (let row = startRow; row < startRow + 3; row += 1) {
      for (let col = startCol; col < startCol + 3; col += 1) {
        areaIndexes.push(row * CENTER_SIZE + col)
      }
    }

    return areaIndexes
  }

  const getBomberTargetIndexes = (originIndex) => {
    const row = Math.floor(originIndex / CENTER_SIZE)
    const col = originIndex % CENTER_SIZE

    const adjacent = []
    const diagonal = []

    const adjacentOffsets = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]
    const diagonalOffsets = [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]

    adjacentOffsets.forEach(([dr, dc]) => {
      const nextRow = row + dr
      const nextCol = col + dc
      if (nextRow < 0 || nextRow >= CENTER_SIZE || nextCol < 0 || nextCol >= CENTER_SIZE) return
      adjacent.push(nextRow * CENTER_SIZE + nextCol)
    })

    diagonalOffsets.forEach(([dr, dc]) => {
      const nextRow = row + dr
      const nextCol = col + dc
      if (nextRow < 0 || nextRow >= CENTER_SIZE || nextCol < 0 || nextCol >= CENTER_SIZE) return
      diagonal.push(nextRow * CENTER_SIZE + nextCol)
    })

    return { adjacent, diagonal }
  }

  const getBomberBlastIndexes = (originIndex, targetIndex = null) => {
    const { adjacent, diagonal } = getBomberTargetIndexes(originIndex)

    if (targetIndex === null) return [...adjacent, ...diagonal]
    if (adjacent.includes(targetIndex)) return adjacent
    if (diagonal.includes(targetIndex)) return diagonal

    return []
  }

  const isValidBomberDetonationTarget = (bomberPiece, targetIndex) => {
    const targetPiece = centerPieces[targetIndex]
    return Boolean(targetPiece && targetPiece.color !== bomberPiece?.color && !targetPiece.isLocked)
  } 

  const detonateBomber = (originIndex, blastType = 'atomic') => {
    const bomberPiece = getPiece('center', originIndex)
    const { adjacent, diagonal } = getBomberTargetIndexes(originIndex)
    const blastTargets = blastType === 'adjacent'
      ? adjacent
      : blastType === 'diagonal'
        ? diagonal
        : [...adjacent, ...diagonal]
    blastTargets.forEach((targetIndex) => {
      clearPieceWithEffects('center', targetIndex, { killerPiece: bomberPiece })
    })
    clearPieceWithEffects('center', originIndex)
    setSelected(null)
    toggleTurn()
  }

  const getBomberBlastTypeForTarget = (originIndex, targetIndex) => {
    const { adjacent, diagonal } = getBomberTargetIndexes(originIndex)
    if (adjacent.includes(targetIndex)) return 'adjacent'
    if (diagonal.includes(targetIndex)) return 'diagonal'
    return null
  }

  const getValidMoves = (piece, region, index, cols) => {
    // Pieces from side boards can move to any empty square on center board
    if (region !== 'center') {
      if (piece?.pctype === 'ninja' || piece?.mvtype === 'ninja') {
        return Array.from({ length: CENTER_SIZE * CENTER_SIZE }, (_, i) => i).filter((i) => !centerPieces[i])
      }
      const middleColumns = CENTER_SIZE % 2 === 0
        ? [CENTER_SIZE / 2 - 1, CENTER_SIZE / 2]
        : [Math.floor(CENTER_SIZE / 2)]

      const normalDeployments = Array.from({ length: CENTER_SIZE * CENTER_SIZE }, (_, i) => i).filter((i) => {
        const columnIndex = i % CENTER_SIZE

        // Ninja can be deployed to any square in the middle files, regardless of side.
        if (piece.pctype === 'ninja') {
          return middleColumns.includes(columnIndex) && !centerPieces[i]
        }

        // Ninja can be deployed to any open square from the sideboard.
        if (piece.pctype === 'ninja') return !centerPieces[i]

        // Default sideboard placement restriction (closest three columns only).
        if (piece.color === 'white' && columnIndex === CENTER_SIZE - 2) return false
        if (piece.color === 'black' && columnIndex === 1) return false

        if (piece.color === 'white' && columnIndex === CENTER_SIZE - 1) return false
        if (piece.color === 'black' && columnIndex === 0) return false

        return !centerPieces[i]
      })

      if (piece.pctype === 'bishop' && isDemonsPiece(piece)) {
        const soulIndexes = Object.keys(soulTiles)
          .map(Number)
          .filter((idx) => getTileMarkColor(soulTiles[idx]) !== piece.color && !centerPieces[idx])
        return [...new Set([...normalDeployments, ...soulIndexes])]
      }

      return normalDeployments
    }

    // Pieces on center board follow chess rules with board orientation
    if (!piece) return []

    const row = Math.floor(index / cols)
    const col = index % cols
    const validMoves = []

    // Determine direction: white moves down (+), black moves up (-)
    const moveDirection = piece.color === 'white' ? 1 : -1

    const isValidPos = (r, c) => r >= 0 && r < CENTER_SIZE && c >= 0 && c < CENTER_SIZE

    const canMoveTo = (r, c) => {
      if (!isValidPos(r, c)) return false
      const targetIndex = r * cols + c
      const targetPiece = centerPieces[targetIndex]
      if (!targetPiece) return true
      if (targetPiece.color === piece.color) return false
      // Prevent non-servant pieces from capturing servants
      if (targetPiece.pctype === 'servant' && piece.pctype !== 'servant') return false
      return !targetPiece.isLocked
    }

    const addMove = (r, c) => {
      if (canMoveTo(r, c)) {
        validMoves.push(r * cols + c)
      }
    }

    const addSlidingMoves = (directions) => {
      for (const [dr, dc] of directions) {
        let r = row + dr
        let c = col + dc
        while (isValidPos(r, c)) {
          const targetIndex = r * cols + c
          const targetPiece = centerPieces[targetIndex]
          if (!targetPiece) {
            validMoves.push(targetIndex)
          } else if (targetPiece.color !== piece.color && !targetPiece.isLocked && targetPiece.pctype !== 'servant') {
            validMoves.push(targetIndex)
            break
          } else {
            break
          }
          r += dr
          c += dc
        }
      }
    }

    if (specialMode && piece.pctype === 'valkyrie') return validMoves
    if (specialMode && piece.pctype === 'oni') return validMoves

    if (specialMode && isSpecial(piece.pctype) && piece.pctype !== 'miner' && region === 'center') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue
          addMove(row + dr, col + dc)
        }
      }
      return validMoves
    }

    if (piece.pctype === 'samurai' || piece.pctype === 'biblical') {
      const directions = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
        [-1, -1], [-1, 1], [1, -1], [1, 1],
      ]

      directions.forEach(([rowDirection, columnDirection]) => {
        const isDiagonal = rowDirection !== 0 && columnDirection !== 0
        const maxDistance = isDiagonal
          ? piece.pctype === 'samurai' ? 1 : 2
          : piece.pctype === 'samurai' ? 2 : 1

        for (let distance = 1; distance <= maxDistance; distance += 1) {
          const targetRow = row + rowDirection * distance
          const targetCol = col + columnDirection * distance
          if (!isValidPos(targetRow, targetCol)) break

          const targetPiece = centerPieces[targetRow * cols + targetCol]
          addMove(targetRow, targetCol)
          if (targetPiece) break
        }
      })

      return validMoves
    }


    switch (piece.mvtype) {
      case 'pawn': {
        const forwardCol = col + moveDirection

        // Move forward (sideways now)
        if (isValidPos(row, forwardCol) && !centerPieces[row * cols + forwardCol]) {
          validMoves.push(row * cols + forwardCol)
        }

        // Diagonal captures (now vertical offsets instead of horizontal)
        for (const newRow of [row - 1, row + 1]) {
          if (isValidPos(newRow, forwardCol)) {
            const targetIndex = newRow * cols + forwardCol
            const targetPiece = centerPieces[targetIndex]
            if (
              targetPiece &&
              targetPiece.color !== piece.color &&
              !targetPiece.isLocked &&
              targetPiece.pctype !== 'servant'
            ) {
              validMoves.push(targetIndex)
            }
          }
        }

        break
      }
      case 'pawnette': {
        const forwardCol = col + moveDirection

        // Move forward (sideways now)
        if (isValidPos(row, forwardCol) && !centerPieces[row * cols + forwardCol]) {
          validMoves.push(row * cols + forwardCol)
        }

        // Diagonal captures (now vertical offsets instead of horizontal)
        for (const newRow of [row - 1, row + 1]) {
          if (isValidPos(newRow, forwardCol)) {
            const targetIndex = newRow * cols + forwardCol
            const targetPiece = centerPieces[targetIndex]
            if (
              targetPiece &&
              targetPiece.color !== piece.color &&
              !targetPiece.isLocked &&
              targetPiece.pctype !== 'servant'
            ) {
              validMoves.push(targetIndex)
            }
          }
        }

        break
      }

      case 'rook': {
        // Can move forward, backward (toward home), left, right
        addSlidingMoves([[moveDirection, 0], [-moveDirection, 0], [0, 1], [0, -1]])
        break
      }
      case 'knight': {
        // Knights can move in all L-shaped moves regardless of orientation
        const moves = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]]
        for (const [dr, dc] of moves) {
          addMove(row + dr, col + dc)
        }
        break
      }
      case 'bishop': {
        // Can move forward-diagonally and backward-diagonally, left-right diagonally
        const diagonals =
          moveDirection === 1
            ? [[1, 1], [1, -1], [-1, 1], [-1, -1]]
            : [[1, 1], [1, -1], [-1, 1], [-1, -1]]
        addSlidingMoves(diagonals)
        break
      }
      case 'queen': {
        // Can move forward, backward, and all diagonals
        addSlidingMoves([
          [moveDirection, 0],
          [-moveDirection, 0],
          [0, 1],
          [0, -1],
          [moveDirection, 1],
          [moveDirection, -1],
          [-moveDirection, 1],
          [-moveDirection, -1],
        ])
        break
      }
      //moves like a chess king
      case 'titan': {
        // Can move one square in any direction including forward/backward
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr !== 0 || dc !== 0) {
              addMove(row + dr, col + dc)
            }
          }
        }
        break
      }
      // Risen angels move like titans
      case 'risen': {
        // Can move one square in any direction including forward/backward
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr !== 0 || dc !== 0) {
              addMove(row + dr, col + dc)
            }
          }
        }
        break
      }
      case 'oni': {
        for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
          for (let step = 1; step <= 1; step++) {
            const r = row + dr * step
            const c = col + dc * step
            if (!isValidPos(r, c)) break
            const targetIndex = r * cols + c
            const targetPiece = centerPieces[targetIndex]
            if (!targetPiece) {
              validMoves.push(targetIndex)
            } else {
              if (targetPiece.color !== piece.color && !targetPiece.isLocked && targetPiece.pctype !== 'servant') {
                validMoves.push(targetIndex)
              }
              break
            }
          }
        }
        break
      }
    }

    return validMoves
  }

  const getValidSpecialMoves = (piece, region, index, cols) => {
    if (!piece || region !== 'center' || piece.isLocked) return []

    if (piece.pctype === 'bishop' && isDemonsPiece(piece)) {
      return Object.entries(soulTiles)
        .filter(([markIndex, markColor]) => (
          markColor !== piece.color && !centerPieces[Number(markIndex)]
        ))
        .map(([markIndex]) => Number(markIndex))
    }

    if (piece.pctype === 'dragon') {
      if (isDragonOnCooldown(piece)) return []
      const usedTargetIds = piece.shapeshiftUsedTargetIds ?? []
      return centerPieces
        .map((targetPiece, targetIndex) => ({ targetPiece, targetIndex }))
        .filter(({ targetPiece }) =>
          targetPiece
          && targetPiece.color !== piece.color
          && !usedTargetIds.includes(targetPiece.id),
        )
        .map(({ targetIndex }) => targetIndex)
    }

    if (piece.pctype === 'valkyrie') return []

    if (piece.pctype === 'gunslinger') {
      if (piece.ammo === 0) {
        return [index]
      }

      const row = Math.floor(index / CENTER_SIZE)
      const col = index % CENTER_SIZE
      const visibleTargets = []
      const directions = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ]

      for (const [dr, dc] of directions) {
        let r = row + dr
        let c = col + dc

        while (r >= 0 && r < CENTER_SIZE && c >= 0 && c < CENTER_SIZE) {
          const targetIndex = r * cols + c
          const targetPiece = centerPieces[targetIndex]

          if (targetPiece) {
            if (targetPiece.color !== piece.color && targetPiece.pctype !== 'servant') {
              visibleTargets.push(targetIndex)
            }
            break
          }

          r += dr
          c += dc
        }
      }

      return visibleTargets
    }

    if (piece.pctype === 'pluto') {
      const deploymentsUsed = plutoDeploymentsByColor[piece.color] ?? 0
      const alreadyHasServant = plutoHasActiveServant(piece.id)
      if (deploymentsUsed >= Math.min(totalDeathCount, 5) || alreadyHasServant) return []

      const row = Math.floor(index / CENTER_SIZE)
      const col = index % CENTER_SIZE
      const adjacentOffsets = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]

      return adjacentOffsets
        .map(([dr, dc]) => ({ row: row + dr, col: col + dc }))
        .filter(({ row: r, col: c }) => r >= 0 && r < CENTER_SIZE && c >= 0 && c < CENTER_SIZE)
        .map(({ row: r, col: c }) => r * cols + c)
        .filter((targetIndex) => !centerPieces[targetIndex])
    }

    if (piece.pctype === 'sheriff') {
      if (isSheriffOnCooldown(piece) || hasActiveSheriffLock(piece)) return []

      const row = Math.floor(index / CENTER_SIZE)
      const col = index % CENTER_SIZE
      return centerPieces
        .map((targetPiece, targetIndex) => ({ targetPiece, targetIndex }))
        .filter(({ targetPiece, targetIndex }) => {
          if (!targetPiece || targetPiece.color === piece.color || targetPiece.isLocked || targetIndex === index || targetPiece.pctype === 'servant') {
            return false
          }
          const targetRow = Math.floor(targetIndex / CENTER_SIZE)
          const targetCol = targetIndex % CENTER_SIZE
          return targetRow === row || targetCol === col
        })
        .map(({ targetIndex }) => targetIndex)
    }

    if (piece.pctype === 'cupid') {
      if (isCupidOnCooldown(piece) || cupidHasActiveLink(piece)) return []
      const firstSelectedTarget = cupidSelections.length > 0
        ? centerPieces[cupidSelections[0]]
        : null

      return centerPieces
        .map((targetPiece, targetIndex) => ({ targetPiece, targetIndex }))
        .filter(({ targetPiece, targetIndex }) =>
          targetPiece
          && targetPiece.color !== piece.color
          && targetPiece.pctype !== 'titan'
          && targetPiece.pctype !== 'servant'
          && targetPiece.id !== piece.id
          && targetIndex !== index
          && (!firstSelectedTarget
            || (targetPiece.mvtype === 'pawn') === (firstSelectedTarget.mvtype === 'pawn')),
        )
        .map(({
          targetIndex }) => targetIndex)
    }

    if (piece.pctype === 'angel') {
      return []
    }

    if (piece.pctype === 'novaQueen') {
      if ((novaQueenStrikesLeft[piece.id] ?? 2) <= 0) return []
      return Array.from({ length: CENTER_SIZE * CENTER_SIZE }, (_, targetIndex) => targetIndex)
    }

    if (piece.pctype === 'bomber') {
      return getBomberBlastIndexes(index).filter((targetIndex) => (
        isValidBomberDetonationTarget(piece, targetIndex)
      ))
    }

    if (piece.pctype === 'berserker') {
      const row = Math.floor(index / CENTER_SIZE)
      const col = index % CENTER_SIZE

      return centerPieces
        .map((_, targetIndex) => targetIndex)
        .filter((targetIndex) => {

          const targetRow = Math.floor(targetIndex / CENTER_SIZE)
          const targetCol = targetIndex % CENTER_SIZE
          return targetRow === row || targetCol === col
        })
    }

    if (piece.pctype === 'detonator') return []

    if (piece.pctype === 'oni') {
      return Object.entries(oniLogos)
        .filter(([logoIndexStr, logoMark]) => {
          const logoIndex = Number(logoIndexStr)
          const targetPiece = centerPieces[logoIndex]
          const blockedByPieceId = oniBlockedMarks[logoIndex]
          const markIsBlocked = Boolean(targetPiece && targetPiece.id === blockedByPieceId)
          return getTileMarkColor(logoMark) === piece.color
            && logoIndex !== index
            && (!targetPiece || targetPiece.color !== piece.color)
            && !markIsBlocked
        })
        .map(([logoIndexStr]) => Number(logoIndexStr))
    }

    if (piece.pctype === 'scientist') {
      return getScientistScrambleTargets(piece, index)
    }

    return []
  }

  const moveSelectedPieceTo = (region, index) => {
    if (gameOver || !selected || isInspectingEnemyPiece) return

    const selectedPiece = getPiece(selected.region, selected.index)
    if (!selectedPiece) {
      setSelected(null)
      return
    }
    if (selectedPiece.isLocked) return

    if (region !== 'center') return

    // Get valid moves for the selected piece - use correct column count based on region
    const cols = selected.region === 'center' ? CENTER_SIZE : BOARD_SIDE_WIDTH
    const validMoves = specialMode
      ? getValidSpecialMoves(selectedPiece, selected.region, selected.index, cols)
      : getValidMoves(selectedPiece, selected.region, selected.index, cols)

    // Check if the target index is in valid moves
    if (!validMoves.includes(index)) {
      return
    }

    if (specialMode && selectedPiece.pctype === 'dragon') {
      const targetPiece = getPiece('center', index)
      const usedTargetIds = selectedPiece.shapeshiftUsedTargetIds ?? []
      if (
        isDragonOnCooldown(selectedPiece)
        || !targetPiece
        || targetPiece.color === selectedPiece.color
        || usedTargetIds.includes(targetPiece.id)
      ) return

      const original = selectedPiece.shapeshiftForm?.original ?? {
        mvtype: selectedPiece.mvtype,
        pctype: selectedPiece.pctype,
        image: selectedPiece.image,
        ammo: selectedPiece.ammo,
        specialUsed: selectedPiece.specialUsed,
      }
      const shapeshiftForm = {
        original,
        targetPieceId: targetPiece.id,
        targetName: targetPiece.pctype,
        targetImage: targetPiece.image,
        copiedCupidPair: cupidSelectionPairs[targetPiece.id] ?? [],
        sourceColor: targetPiece.shapeshiftForm?.sourceColor ?? targetPiece.color,
        sourceDeckType: targetPiece.shapeshiftForm?.sourceDeckType
          ?? (targetPiece.color === 'white' ? whiteType : blackType),
        startedAtTeamTurn: selectedPiece.shapeshiftForm?.startedAtTeamTurn
          ?? (scientistTeamTurns[selectedPiece.color] ?? 0) + 1,
      }

      const shapeshiftedPiece = {
        ...selectedPiece,
        ...targetPiece,
        id: selectedPiece.id,
        color: selectedPiece.color,
        dragonCooldownStartedAtTeamTurn: selectedPiece.dragonCooldownStartedAtTeamTurn,
        shapeshiftForm,
        shapeshiftUsedTargetIds: [...usedTargetIds, targetPiece.id],
      }
      setPiece('center', selected.index, shapeshiftedPiece)
      copyShapeshiftAbilityState(targetPiece, shapeshiftedPiece)
      setSelected(null)
      setSpecialMode(false)
      toggleTurn()
      return
    }

    // Check if pawn-like pieces should be promoted on the far column.
    let pieceToPlace = selectedPiece
    if (selectedPiece.mvtype === 'pawn') {
      const columnIndex = index % CENTER_SIZE
      const reachedPromotionColumn =
        (selectedPiece.color === 'white' && columnIndex === CENTER_SIZE - 1) ||
        (selectedPiece.color === 'black' && columnIndex === 0)

      if (reachedPromotionColumn) {
        // Western-deck pawns (which are represented as pctype 'pawnette')
        // should promote into a `miner` with `titan` movement.
        if (selectedPiece.pctype === 'pawnette') {
          setWesternGoldByColor((previous) => ({
            ...previous,
            [selectedPiece.color]: previous[selectedPiece.color] + 1,
          }))
          pieceToPlace = {
            ...selectedPiece,
            mvtype: 'titan',
            pctype: 'miner',
            image: selectedPiece.color === 'white' ? lightMiner : darkMiner,
          }
        } else if (selectedPiece.pctype === 'droid') {
          // Droids gain a one-time detonate special instead of promoting.
          pieceToPlace = {
            ...selectedPiece,
            pctype: 'detonator',
            mvtype: 'detonator',
          }
        } else if (selectedPiece.pctype === 'fallen') {
          // Fallen pieces promote into risen angels with titan movement.
          pieceToPlace = {
            ...createPiece(selectedPiece.color, 'risen'),
            id: selectedPiece.id,
          }
        } else if (isFeudalPiece(selectedPiece)) {
          // Samurai deck pawns promote into Oni.
          pieceToPlace = {
            ...selectedPiece,
            mvtype: 'oni',
            pctype: 'oni',
            image: selectedPiece.color === 'white' ? lightOni : darkOni,
          }
        } else {
          // Standard pawns and other pawn-like variants promote into the deck's royal piece.
          pieceToPlace = {
            ...createPiece(selectedPiece.color, getRoyalMvtype(selectedPiece.color)),
            id: selectedPiece.id,
          }
        }
      }
    }

    if (selectedPiece.mvtype === 'pawnette') {
      const columnIndex = index % CENTER_SIZE
      const reachedPromotionColumn =
        (selectedPiece.color === 'white' && columnIndex === CENTER_SIZE - 1) ||
        (selectedPiece.color === 'black' && columnIndex === 0)

      if (reachedPromotionColumn) {
        setWesternGoldByColor((previous) => ({
          ...previous,
          [selectedPiece.color]: previous[selectedPiece.color] + 1,
        }))
        pieceToPlace = {
          ...selectedPiece,
          mvtype: 'titan',
          pctype: 'miner',
          image: selectedPiece.color === 'white' ? lightMiner : darkMiner,
        }
      }
    }

    if (specialMode && selectedPiece.pctype === 'bomber') {
      if (!isValidBomberDetonationTarget(selectedPiece, index)) return
      const blastType = getBomberBlastTypeForTarget(selected.index, index)
      if (!blastType) return
      detonateBomber(selected.index, blastType)
      return
    }

    if (specialMode && selectedPiece.pctype === 'gunslinger') {
      const targetPiece = getPiece(region, index)
      const shootingPiece = { ...selectedPiece, ammo: selectedPiece.ammo === 0 ? 1 : 0 }

      if (selectedPiece.ammo === 0) {
        if (index !== selected.index) return
        setPiece('center', selected.index, shootingPiece)
      } else {
        if (targetPiece?.isLocked || targetPiece?.pctype === 'servant') return
        clearPieceWithEffects(region, index, { killerPiece: selectedPiece })
        setPiece('center', selected.index, shootingPiece)
      }

      setSelected(null)
      toggleTurn()
      return
    }

    if (specialMode && selectedPiece.pctype === 'cupid') {
      if (isCupidOnCooldown(selectedPiece) || cupidHasActiveLink(selectedPiece)) return
      const targetPiece = getPiece(region, index)
      if (
        !targetPiece
        || targetPiece.color === selectedPiece.color
        || targetPiece.pctype === 'titan'
        || targetPiece.pctype === 'servant'
      ) return
      const firstSelectedTarget = cupidSelections.length > 0
        ? getPiece('center', cupidSelections[0])
        : null
      if (
        firstSelectedTarget
        && (targetPiece.mvtype === 'pawn') !== (firstSelectedTarget.mvtype === 'pawn')
      ) return

      setCupidSelections((previous) => {
        if (previous.includes(index)) {
          return previous.filter((selectionIndex) => selectionIndex !== index)
        }

        if (previous.length >= 2) {
          return [previous[1], index]
        }

        return [...previous, index]
      })
      return
    }

    if (specialMode && selectedPiece.pctype === 'pluto') {
      const deploymentsUsed = plutoDeploymentsByColor[selectedPiece.color] ?? 0
      const alreadyHasServant = plutoHasActiveServant(selectedPiece.id)
      if (deploymentsUsed >= Math.min(totalDeathCount, 5) || alreadyHasServant) return

      const targetPiece = getPiece(region, index)
      if (targetPiece) return
      const fromRow = Math.floor(selected.index / CENTER_SIZE)
      const fromCol = selected.index % CENTER_SIZE
      const toRow = Math.floor(index / CENTER_SIZE)
      const toCol = index % CENTER_SIZE
      const rowDelta = toRow - fromRow
      const colDelta = toCol - fromCol
      const isAdjacentOrthogonal = Math.abs(rowDelta) + Math.abs(colDelta) === 1
      if (!isAdjacentOrthogonal) return

      setSelected(null)
      toggleTurn()
      setCenterPieces((previous) => {
        if (previous[index]) return previous
        const next = [...previous]
        next[index] = createServantPiece(selectedPiece.color, { dr: rowDelta, dc: colDelta }, selectedPiece.id)
        return next
      })
      setPlutoDeploymentsByColor((previous) => ({
        ...previous,
        [selectedPiece.color]: deploymentsUsed + 1,
      }))
      return
    }

    if (specialMode && selectedPiece.pctype === 'novaQueen') {
      setNovaQueenTargetIndex(index)
      return
    }

    if (specialMode && selectedPiece.pctype === 'sheriff') {
      const targetPiece = getPiece(region, index)
      if (!targetPiece || targetPiece.color === selectedPiece.color || targetPiece.isLocked) return
      if (isSheriffOnCooldown(selectedPiece) || hasActiveSheriffLock(selectedPiece)) return

      setPiece(region, index, {
        ...targetPiece,
        isLocked: true,
        lockedBySheriffId: selectedPiece.id,
      })
      setPiece('center', selected.index, {
        ...selectedPiece,
        hasDeputyBadge: true,
      })
      setSelected(null)
      toggleTurn()
      return
    }

    if (specialMode && selectedPiece.pctype === 'scientist') {
      const targetPiece = getPiece(region, index)
      if (!targetPiece || targetPiece.color === selectedPiece.color) return
      if (!scrambleScientistTarget(selectedPiece, targetPiece, index)) return

      setScientistCooldowns((previous) => ({
        ...previous,
        [selectedPiece.id]: {
          team: selectedPiece.color,
          teamTurnCountAtUse: scientistTeamTurns[selectedPiece.color] ?? 0,
        },
      }))

      setSelected(null)
      toggleTurn()
      return
    }

    if (specialMode && selectedPiece.pctype === 'berserker') {
      const fromRow = Math.floor(selected.index / CENTER_SIZE)
      const fromCol = selected.index % CENTER_SIZE
      const toRow = Math.floor(index / CENTER_SIZE)
      const toCol = index % CENTER_SIZE

      // Determine direction: row, column, or invalid
      let directionRow = 0
      let directionCol = 0

      if (fromRow === toRow) {
        // Moving along a row
        directionCol = toCol > fromCol ? 1 : -1
      } else if (fromCol === toCol) {
        // Moving along a column
        directionRow = toRow > fromRow ? 1 : -1
      } else {
        return // Invalid target (shouldn't happen with valid special moves)
      }

      // Collect all indices to clear in the path
      const indicesToClear = []
      let currentRow = fromRow + directionRow
      let currentCol = fromCol + directionCol

      while (currentRow >= 0 && currentRow < CENTER_SIZE && currentCol >= 0 && currentCol < CENTER_SIZE) {
        const currentIndex = currentRow * CENTER_SIZE + currentCol
        indicesToClear.push(currentIndex)
        currentRow += directionRow
        currentCol += directionCol
      }

      // Clear all pieces in the path
      indicesToClear.forEach((indexToClear) => {
        clearPieceWithEffects('center', indexToClear)
      })

      // Move berserker to the last valid position in that direction
      const finalRow = currentRow - directionRow
      const finalCol = currentCol - directionCol
      const finalIndex = finalRow * CENTER_SIZE + finalCol

      // Move berserker to the end and mark as dizzy
      const dizzyBerserker = {
        ...selectedPiece,
        isDizzy: true,
      }

      clearPiece('center', selected.index)
      setPiece('center', finalIndex, dizzyBerserker)

      // Record the turn count when this berserker became dizzy
      setDizzyBerserkerTurns((prev) => ({
        ...prev,
        [selectedPiece.id]: turnCount,
      }))

      setSelected(null)
      toggleTurn()
      return
    }

    const targetPiece = getPiece(region, index)
    const servantSelfDestructs = (
      selectedPiece.pctype === 'servant'
      && Boolean(targetPiece)
      && targetPiece.color !== selectedPiece.color
    )

    // Prevent non-servant pieces from capturing servants
    if (targetPiece?.pctype === 'servant' && selectedPiece.pctype !== 'servant') {
      return
    }

    if (selected.region === 'center' && selected.index === index) {
      setSelected(null)
      return
    }

    const sheriffMoved = selectedPiece.pctype === 'sheriff'
      && selected.region === 'center'
      && (selected.region !== region || selected.index !== index)
    const movedPiece = sheriffMoved ? { ...pieceToPlace, hasDeputyBadge: false } : pieceToPlace

    if (sheriffMoved) {
      unlockPieceLockedBySheriff(selectedPiece.id)
    }

    const oniTeleported = specialMode && selectedPiece.pctype === 'oni'
    const oniTeleportKilledPiece = oniTeleported
      && targetPiece
      && targetPiece.color !== selectedPiece.color
      && targetPiece.pctype !== 'servant'
      && !targetPiece.isImmortal
    clearPieceWithEffects(region, index, { killerPiece: selectedPiece })

    if (oniTeleportKilledPiece) {
      setOniLogos((previous) => {
        const next = { ...previous }
        delete next[index]
        return next
      })
      setOniBlockedMarks((previous) => {
        const next = { ...previous }
        delete next[index]
        return next
      })
    }

    if (servantSelfDestructs) {
      clearPiece(selected.region, selected.index)
      setSelected(null)
      toggleTurn()
      return
    }

    setPiece(region, index, movedPiece)

    const consumesSoulMark = movedPiece.pctype === 'bishop'
      && isDemonsPiece(movedPiece)
      && soulTiles[index] !== undefined
      && getTileMarkColor(soulTiles[index]) !== movedPiece.color
      && !targetPiece
      && (selected.region !== 'center' || specialMode)

    if (consumesSoulMark) {
      setSoulTiles((previous) => {
        const next = { ...previous }
        delete next[index]
        return next
      })
    }

    clearPiece(selected.region, selected.index)
    setSelected(null)
    toggleTurn()
  }

  const getValidMovesForHighlight = () => {
    if (!selected) return []
    const piece = getPiece(selected.region, selected.index)
    if (!piece || piece.isLocked) return []

    const cols = selected.region === 'center' ? CENTER_SIZE : BOARD_SIDE_WIDTH
    return specialMode
      ? getValidSpecialMoves(piece, selected.region, selected.index, cols)
      : getValidMoves(piece, selected.region, selected.index, cols)
  }

  const getBerserkerEndpointIndexes = (index) => {
    const row = Math.floor(index / CENTER_SIZE)
    const col = index % CENTER_SIZE
    const endpointIndexes = [
      row * CENTER_SIZE,
      row * CENTER_SIZE + (CENTER_SIZE - 1),
      col,
      (CENTER_SIZE - 1) * CENTER_SIZE + col,
    ]

    return [...new Set(endpointIndexes)].filter((endpointIndex) => endpointIndex !== index)
  }

  const handleCellClick = (region, index) => {
    if (gameOver || isWendigoTransforming) return
    const piece = getPiece(region, index)
    const viewerColor = isMultiplayer ? playerColor : currentTurn
    const canControlTurn = !isMultiplayer || currentTurn === playerColor

    if (!canControlTurn) {
      if (piece?.color !== viewerColor && canInspectAbilityPiece(piece, region)) {
        setSelected({ region, index })
        setSpecialMode(true)
        setIsInspectingEnemyPiece(true)
      } else if (isInspectingEnemyPiece) {
        setSelected(null)
        setSpecialMode(false)
        setIsInspectingEnemyPiece(false)
      }
      return
    }

    if (isInspectingEnemyPiece) {
      if (selected?.region === region && selected?.index === index) {
        setSelected(null)
        setSpecialMode(false)
        setIsInspectingEnemyPiece(false)
        return
      }
      if (piece && canSelect(piece)) {
        setIsInspectingEnemyPiece(false)
        setSpecialMode(false)
        activateSelection(region, index)
        return
      }
      if (piece?.color !== viewerColor && canInspectAbilityPiece(piece, region)) {
        setSelected({ region, index })
        setSpecialMode(true)
        return
      }
      setSelected(null)
      setSpecialMode(false)
      setIsInspectingEnemyPiece(false)
      return
    }

    if (!selected && piece?.color !== viewerColor && canInspectAbilityPiece(piece, region)) {
      setSelected({ region, index })
      setSpecialMode(true)
      setIsInspectingEnemyPiece(true)
      return
    }

    if (specialMode && selected) {
      const selectedPiece = getPiece(selected.region, selected.index)

      if (selectedPiece?.pctype === 'bomber' || selectedPiece?.pctype === 'novaQueen') {
        if (selected.region === region && selected.index === index) {
          activateSelection(region, index)
          return
        }

        moveSelectedPieceTo(region, index)
        return
      }
    }

    if (piece && canSelect(piece)) {
      activateSelection(region, index)
      return
    }

    if (selected) {
      moveSelectedPieceTo(region, index)
    }
  }

  const getSelectedPiece = () => {
    if (!selected) return null
    return getPiece(selected.region, selected.index)
  }

  const selectedPiece = getSelectedPiece()


  const getCupidLinkedHighlightIndexes = (piece, pieceIndex) => {
    if (!piece) return []
    if (piece.pctype === 'cupid' && !specialMode) return []

    const indexes = []
    const highlightedIds = new Set([piece.id])

    const linkedPieceIds = getCupidLinkedIds(piece.id)
    if (linkedPieceIds.length > 0) {
      indexes.push(pieceIndex)
      linkedPieceIds.forEach((linkedPieceId) => {
        highlightedIds.add(linkedPieceId)
        const linkedIndex = centerPieces.findIndex((targetPiece) => targetPiece?.id === linkedPieceId)
        if (linkedIndex !== -1) indexes.push(linkedIndex)
      })
    }

    centerPieces.forEach((candidate, candidateIndex) => {
      if (candidate?.pctype !== 'cupid') return
      const linkedPairIds = cupidSelectionPairs[candidate.id] ?? []
      if (candidate.id !== piece.id && !linkedPairIds.some((linkedId) => highlightedIds.has(linkedId))) return

      indexes.push(candidateIndex)
      linkedPairIds.forEach((linkedId) => {
        highlightedIds.add(linkedId)
        const linkedIndex = centerPieces.findIndex((targetPiece) => targetPiece?.id === linkedId)
        if (linkedIndex !== -1) indexes.push(linkedIndex)
      })
    })

    return [...new Set(indexes)]
  }
  const isValkyrieMarkBlocked = Boolean(
    selectedPiece?.pctype === 'valkyrie'
    && valkyrieMarks[selectedPiece.id] === undefined
    && Object.entries(valkyrieMarks).some(([valkyrieId, mark]) => (
      Number(valkyrieId) !== selectedPiece.id && mark.index === selected.index
    )),
  )
  const specialActionVisible = Boolean(
    !isInspectingEnemyPiece
    && !selectedPiece?.isLocked
    && (isShapeshiftedDragon(selectedPiece)
      || (specialMode && selectedPiece?.pctype === 'miner' && selected?.region === 'center')
      || (selectedPiece?.pctype === 'sheriff' && selected?.region === 'center')
      || (specialMode && (selectedPiece?.pctype === 'gunslinger'
      || selectedPiece?.pctype === 'cupid'
      || selectedPiece?.pctype === 'angel'
      || selectedPiece?.pctype === 'novaQueen'
      || selectedPiece?.pctype === 'pluto'
      || selectedPiece?.pctype === 'bomber'
      || selectedPiece?.pctype === 'valkyrie'
      || selectedPiece?.pctype === 'detonator'
        || selectedPiece?.pctype === 'dragon'
        || selectedPiece?.pctype === 'scientist')))
  )
  const specialActionEnabled = Boolean(
    specialActionVisible
    && ((selectedPiece?.pctype === 'gunslinger' && selectedPiece?.ammo === 0)
      || (selectedPiece?.pctype === 'sheriff' && !isSheriffOnCooldown(selectedPiece) && !hasActiveSheriffLock(selectedPiece))
      || (selectedPiece?.pctype === 'cupid'
        && cupidSelections.length === 2
        && !isCupidOnCooldown(selectedPiece)
        && !cupidHasActiveLink(selectedPiece))
      || (selectedPiece?.pctype === 'angel'
        && (angelReviveAttemptsByColor[selectedPiece.color] ?? 0) < 4
        && fallenPiecesByColor[selectedPiece.color]?.length > 0)
      || (selectedPiece?.pctype === 'novaQueen'
        && (novaQueenStrikesLeft[selectedPiece?.id] ?? 2) > 0
        && ((novaQueenStrikesLeft[selectedPiece?.id] ?? 2) !== 2 || novaQueenTargetIndex !== null))
      || selectedPiece?.pctype === 'bomber'
      || (selectedPiece?.pctype === 'valkyrie' && !isValkyrieMarkBlocked)
      || selectedPiece?.pctype === 'detonator'
      || (selectedPiece?.pctype === 'miner'
        && selected.region === 'center'
        && minerMiningTurnById[selectedPiece.id] !== turnCount)
      || (selectedPiece?.pctype === 'scientist' && !isScientistOnCooldown(selectedPiece) && getScientistScrambleTargets(selectedPiece, selected.index).length > 0)
      || (selectedPiece?.pctype === 'dragon' && !isDragonOnCooldown(selectedPiece)
        && getValidSpecialMoves(selectedPiece, selected.region, selected.index, CENTER_SIZE).length > 0)
      || (isShapeshiftedDragon(selectedPiece)
        && getValidSpecialMoves(selectedPiece, selected.region, selected.index, CENTER_SIZE).length > 0))
  )
  const shiftBackEnabled = Boolean(
    isShapeshiftedDragon(selectedPiece)
    && (!isMultiplayer || currentTurn === playerColor)
  )

  const isValkyrieReturnBlocked = Boolean(
    selectedPiece?.pctype === 'valkyrie'
    && valkyrieMarks[selectedPiece?.id] !== undefined
    && getPiece('center', valkyrieMarks[selectedPiece?.id]?.index)
  )

  const getAngelDeathChance = (angelPiece) => {
    if (!angelPiece) return 0

    const attemptsUsed = angelReviveAttemptsByColor[angelPiece.color] ?? 0
    return Math.min(4, attemptsUsed + 1) / 4
  }

  const getAngelDeathPercentage = (angelPiece) => Math.floor(getAngelDeathChance(angelPiece) * 100)

  const specialActionLabel = selectedPiece?.pctype === 'gunslinger'
    ? isShapeshiftedDragon(selectedPiece) && selectedPiece.ammo > 0 ? 'Shoot' : 'Reload'
    : selectedPiece?.pctype === 'sheriff'
      ? isSheriffOnCooldown(selectedPiece)
        ? `Lock-up (${getSheriffCooldownRotationsRemaining(selectedPiece)} turns left)`
        : hasActiveSheriffLock(selectedPiece) ? 'Lock-up active' : 'Lock-up'
      : selectedPiece?.pctype === 'cupid'
        ? isCupidOnCooldown(selectedPiece)
          ? `Link (${getCupidCooldownRotationsRemaining(selectedPiece)} turns left)`
          : `Link (${cupidSelections.length}/2)`
        : selectedPiece?.pctype === 'dragon'
          ? isDragonOnCooldown(selectedPiece)
            ? `Shapeshift (${getDragonCooldownTurnsRemaining(selectedPiece)} turns left)`
            : 'Shapeshift'
          : selectedPiece?.pctype === 'berserker'
            ? 'Charge'
            : selectedPiece?.pctype === 'oni'
              ? 'Teleport'
        : selectedPiece?.pctype === 'angel'
          ? `Heal (${getAngelDeathPercentage(selectedPiece)}% Death)`
          : selectedPiece?.pctype === 'novaQueen'
            ? `Nova Strike (${novaQueenStrikesLeft[selectedPiece?.id] ?? 2} Left)`
            : selectedPiece?.pctype === 'pluto'
              ? `Summon (${Math.max(0, Math.min(totalDeathCount, 5) - (plutoDeploymentsByColor[selectedPiece?.color] ?? 0))})`
              : selectedPiece?.pctype === 'bomber'
                ? 'Atomic'
                : selectedPiece?.pctype === 'valkyrie'
                  ? (valkyrieMarks[selectedPiece?.id] !== undefined ? 'Return' : 'Mark')
                  : selectedPiece?.pctype === 'detonator'
                    ? 'Detonate'
                    : selectedPiece?.pctype === 'scientist'
                      ? isScientistOnCooldown(selectedPiece)
                        ? `Scramble (${getScientistCooldownTurnsRemaining(selectedPiece)} turns left)`
                        : 'Scramble'
                      : selectedPiece?.pctype === 'miner'
                        ? 'Mine'
                        : 'Special'

  const transformActionVisible = Boolean(
    !isInspectingEnemyPiece
    && selectedPiece?.color === currentTurn
    && selected?.region === 'center'
    && selectedPiece
    && selectedPiece.mvtype !== 'pawn'
    && isWesternDeck(selectedPiece.color)
    && westernGoldByColor[selectedPiece.color] >= WENDIGO_TRANSFORM_COST,
  )
  const actionControlsVisible = specialActionVisible || transformActionVisible

  const completeWendigoTransformation = () => {
    if (isInspectingEnemyPiece || !transformActionVisible || !selected || !selectedPiece) return
    if (isMultiplayer && currentTurn !== playerColor) return

    const wasShapeshifted = isShapeshiftedDragon(selectedPiece)
    if (selectedPiece.pctype === 'sheriff' || wasShapeshifted) {
      unlockPieceLockedBySheriff(selectedPiece.id)
    }
    if (wasShapeshifted) clearShapeshiftAbilityState(selectedPiece)
    if (selectedPiece.pctype === 'cupid' && !wasShapeshifted) {
      const selectionPair = cupidSelectionPairs[selectedPiece.id] ?? []
      setCupidLinks((previous) => removeCupidSelectionPairLinks(
        removeAllCupidLinksForSource(previous, selectedPiece.id),
        selectionPair,
      ))
      setCupidSelectionPairs((previous) => {
        const next = { ...previous }
        delete next[selectedPiece.id]
        return next
      })
      setCupidSelections([])
    }
    if (selectedPiece.pctype === 'pluto') removeServantsForPluto(selectedPiece.id)
    if (selectedPiece.pctype === 'valkyrie') {
      setValkyrieMarks((previous) => {
        const next = { ...previous }
        delete next[selectedPiece.id]
        return next
      })
    }
    const pieceToTransform = { ...selectedPiece }
    delete pieceToTransform.shapeshiftForm
    setPiece('center', selected.index, {
      ...pieceToTransform,
      mvtype: 'queen',
      pctype: 'wendigo',
      image: null,
    })
    setWesternGoldByColor((previous) => ({
      ...previous,
      [selectedPiece.color]: previous[selectedPiece.color] - WENDIGO_TRANSFORM_COST,
    }))
    setSelected(null)
    setSpecialMode(false)
    toggleTurn()
  }

  const handleTransformToWendigo = () => {
    if (isWendigoTransforming || isInspectingEnemyPiece || !transformActionVisible || !selected || !selectedPiece) return
    if (isMultiplayer && currentTurn !== playerColor) return

    setIsWendigoTransforming(true)
    window.setTimeout(() => {
      completeWendigoTransformation()
      setIsWendigoTransforming(false)
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420)
  }

  const handleDragonShiftBack = () => {
    if (!shiftBackEnabled || !selected || !selectedPiece?.shapeshiftForm) return

    const cooldownStartedAtTeamTurn = (scientistTeamTurns[selectedPiece.color] ?? 0) + 1
    clearShapeshiftAbilityState(selectedPiece)
    setPiece('center', selected.index, restoreDragonForm(selectedPiece, cooldownStartedAtTeamTurn))
    setSelected(null)
    setSpecialMode(false)
    toggleTurn()
  }

  const handleShapeshiftAbilityAction = () => {
    if (!isShapeshiftedDragon(selectedPiece) || !selected) return
    if (selectedPiece.pctype === 'gunslinger' && selectedPiece.ammo === 0) {
      handleSpecialAction()
      return
    }

    const targetMoves = getValidSpecialMoves(
      selectedPiece,
      selected.region,
      selected.index,
      CENTER_SIZE,
    )
    if (!specialMode && targetMoves.length > 0) {
      setSpecialMode(true)
      return
    }

    if (['sheriff', 'scientist', 'pluto', 'berserker'].includes(selectedPiece.pctype)
      || (selectedPiece.pctype === 'gunslinger' && selectedPiece.ammo > 0)) {
      setSpecialMode(true)
      return
    }

    handleSpecialAction()
  }

  const handleSpecialAction = () => {
    if (isInspectingEnemyPiece || !specialActionEnabled || !selectedPiece || !selected) return
    if (isMultiplayer && currentTurn !== playerColor) return
    if (selectedPiece.pctype === 'sheriff') {
      setSpecialMode(true)
      return
    }
    if (selectedPiece.pctype === 'miner') {
      const randomValue = new Uint8Array(1)
      window.crypto.getRandomValues(randomValue)
      const goldEarned = randomValue[0] % 3
      setMinerMiningTurnById((previous) => ({
        ...previous,
        [selectedPiece.id]: turnCount,
      }))
      setWesternGoldByColor((previous) => ({
        ...previous,
        [selectedPiece.color]: previous[selectedPiece.color] + goldEarned,
      }))
      const reward = { goldEarned, id: selectedPiece.id }
      setMineReward(reward)
      setSelected(null)
      setSpecialMode(false)
      window.setTimeout(() => {
        setMineReward((previous) => previous === reward ? null : previous)
      }, 1500)
      return
    }
    if (selectedPiece.pctype === 'dragon') {
      setSpecialMode(true)
      return
    }
    if (selectedPiece.pctype === 'bomber') {
      detonateBomber(selected.index)
      return
    }
    if (selectedPiece.pctype === 'gunslinger') {
      setPiece(selected.region, selected.index, {
        ...selectedPiece,
        ammo: 1,
        image: selectedPiece.shapeshiftForm?.targetImage ?? pieceImages[selectedPiece.color][selectedPiece.mvtype],
      })
      setSelected(null)
      toggleTurn()
      return
    }

    if (selectedPiece.pctype === 'angel') {
      const attemptsUsed = angelReviveAttemptsByColor[selectedPiece.color] ?? 0
      if (attemptsUsed >= 4) return

      const fallenPieces = fallenPiecesByColor[selectedPiece.color] ?? []
      if (fallenPieces.length === 0) return

      const revivedPiece = {
        ...fallenPieces[fallenPieces.length - 1],
        hasBeenRevived: true,
      }
      const revivedColor = revivedPiece?.color ?? selectedPiece.color
      const sideRegion = revivedColor === 'white' ? 'top' : 'bottom'
      const sidePieces = revivedColor === 'white' ? topPieces : bottomPieces
      const emptySideIndex = sidePieces.findIndex((piece) => !piece)

      if (emptySideIndex === -1) return

      setPiece(sideRegion, emptySideIndex, revivedPiece)
      setAngelReviveAttemptsByColor((previous) => ({
        ...previous,
        [selectedPiece.color]: Math.min(4, (previous[selectedPiece.color] ?? 0) + 1),
      }))

      setFallenPiecesByColor((previous) => ({
        ...previous,
        [selectedPiece.color]: previous[selectedPiece.color].slice(0, -1),
      }))

      const deathChance = getAngelDeathChance(selectedPiece)
      const angelDies = Math.random() < deathChance
      console.log("angelDies:", angelDies)
      if (angelDies) {
        clearPieceWithEffects(selected.region, selected.index)
      } else {
        setPiece(selected.region, selected.index, selectedPiece)
      }

      setSelected(null)
      toggleTurn()
      return
    }

    if (selectedPiece.pctype === 'cupid') {
      if (isCupidOnCooldown(selectedPiece) || cupidHasActiveLink(selectedPiece)) return
      const [firstTargetIndex, secondTargetIndex] = cupidSelections
      const firstTarget = getPiece('center', firstTargetIndex)
      const secondTarget = getPiece('center', secondTargetIndex)
      if (
        !firstTarget
        || !secondTarget
        || firstTarget.pctype === 'titan'
        || secondTarget.pctype === 'titan'
        || firstTarget.pctype === 'servant'
        || secondTarget.pctype === 'servant'
        || (firstTarget.mvtype === 'pawn') !== (secondTarget.mvtype === 'pawn')
      ) return

      const { linkedIds } = getCupidLinksWithNewPair(cupidLinks, firstTarget.id, secondTarget.id)
      const opponentLinkCount = linkedIds
        .filter((linkedId) => linkedId !== selectedPiece.id)
        .map((linkedId) => centerPieces.find((piece) => piece?.id === linkedId))
        .filter((piece) => piece?.color && piece.color !== selectedPiece.color)
        .length
      setCupidLinks((previous) => addCupidLink(previous, firstTarget.id, secondTarget.id))

      if (opponentLinkCount > 2) {
        const linkedCupidId = findCupidIdLinkingTarget(firstTarget.id, selectedPiece.color, selectedPiece.id)
          ?? findCupidIdLinkingTarget(secondTarget.id, selectedPiece.color, selectedPiece.id)

        if (linkedCupidId) {
          setCupidLinks((previous) => addCupidLink(previous, selectedPiece.id, linkedCupidId))
        }
      }

      setCupidSelectionPairs((previous) => ({
        ...previous,
        [selectedPiece.id]: [firstTarget.id, secondTarget.id],
      }))

      setPiece('center', selected.index, selectedPiece)
      setCupidSelections([])
      setSelected(null)
      toggleTurn()
    }

    if (selectedPiece.pctype === 'valkyrie') {
      const existingMark = valkyrieMarks[selectedPiece.id]
      if (existingMark === undefined) {
        const markAlreadyOwned = Object.entries(valkyrieMarks).some(([valkyrieId, mark]) => (
          Number(valkyrieId) !== selectedPiece.id && mark.index === selected.index
        ))
        if (markAlreadyOwned) return

        // Mark current location — does not cost a turn
        setValkyrieMarks((previous) => ({
          ...previous,
          [selectedPiece.id]: {
            index: selected.index,
            color: selectedPiece.color,
            order: Date.now() * 1000 + markOrderSequence.current++,
          },
        }))
        setSpecialMode(false)
        setSelected(null)
      } else {
        // Return to marked spot — costs a turn
        const targetIndex = existingMark.index
        const targetPiece = getPiece('center', targetIndex)
        if (targetPiece) return
        clearPiece(selected.region, selected.index)
        setPiece('center', targetIndex, selectedPiece)
        setValkyrieMarks((previous) => {
          const next = { ...previous }
          delete next[selectedPiece.id]
          return next
        })
        setSelected(null)
        toggleTurn()
      }
      return
    }

    if (selectedPiece.pctype === 'detonator') {
      const validTargets = centerPieces
        .map((targetPiece, targetIndex) => ({ targetPiece, targetIndex }))
        .filter(({ targetPiece, targetIndex }) =>
          targetIndex !== selected.index &&
          (!targetPiece || targetPiece.color !== selectedPiece.color)
        )
      if (validTargets.length === 0) return

      const { targetPiece, targetIndex } = validTargets[Math.floor(Math.random() * validTargets.length)]
      if (targetPiece) clearPieceWithEffects('center', targetIndex, { killerPiece: selectedPiece })

      setAirstrikeTeam(selectedPiece.color)
      setAirstrikeDisplayTiles([targetIndex])
      setTimeout(() => {
        setAirstrikeDisplayTiles([])
        setAirstrikeTeam(null)
      }, 1000)

      clearPieceWithEffects(selected.region, selected.index)
      setSelected(null)
      toggleTurn()
      return
    }

    if (selectedPiece.pctype === 'novaQueen') {
      const strikesRemaining = novaQueenStrikesLeft[selectedPiece.id] ?? 2
      if (strikesRemaining <= 0) return

      // Determine strike pool based on which strike this is
      const strikePool = []
      const isFirstStrike = strikesRemaining === 2

      if (isFirstStrike) {
        if (novaQueenTargetIndex === null) return
        getNovaQueenAreaIndexes(novaQueenTargetIndex).forEach((targetIndex) => {
          strikePool.push({ region: 'center', index: targetIndex })
        })
      } else {
        // Second strike: anywhere on the center board
        for (let i = 0; i < CENTER_SIZE * CENTER_SIZE; i++) {
          strikePool.push({ region: 'center', index: i })
        }
      }

      const shuffledTargets = [...strikePool]
      for (let i = shuffledTargets.length - 1; i > 0; i -= 1) {
        const swapIndex = Math.floor(Math.random() * (i + 1))
          ;[shuffledTargets[i], shuffledTargets[swapIndex]] = [shuffledTargets[swapIndex], shuffledTargets[i]]
      }

      const strikeTargets = shuffledTargets.slice(0, Math.min(3, shuffledTargets.length))
      const strikeCoordinates = strikeTargets.map(({ index: targetIndex }) => {
        const x = targetIndex % CENTER_SIZE
        const y = Math.floor(targetIndex / CENTER_SIZE)
        return { x, y }
      })
      console.log(`Nova Queen Airstrike ${isFirstStrike ? '1' : '2'} Targets:`, strikeCoordinates.map(({ x, y }) => `(${x},${y})`).join(', '))

      strikeTargets.forEach(({ region: targetRegion, index: targetIndex }) => {
        const targetPiece = centerPieces[targetIndex]
        if (targetPiece) {
          clearPieceWithEffects(targetRegion, targetIndex, { killerPiece: selectedPiece })
        }
      })

      // Check if Nova Queen was hit by her own airstrike
      const novaQueenHit = strikeTargets.some(({ index: targetIndex }) => targetIndex === selected.index)

      if (novaQueenHit) {
        // Nova Queen dies from her own airstrike
        clearPieceWithEffects(selected.region, selected.index)
        setNovaQueenTargetIndex(null)
        setSelected(null)
        toggleTurn()
        return
      }

      // Display explosion on airstrike tiles for 1 second
      const strikeIndices = strikeTargets.map(({ index: targetIndex }) => targetIndex)
      setAirstrikeTeam(selectedPiece.color)
      setAirstrikeDisplayTiles(strikeIndices)
      setTimeout(() => {
        setAirstrikeDisplayTiles([])
        setAirstrikeTeam(null)
      }, 1000)

      // Update strikes remaining
      const newStrikesRemaining = strikesRemaining - 1
      setNovaQueenStrikesLeft((previous) => ({
        ...previous,
        [selectedPiece.id]: newStrikesRemaining,
      }))

      // Update piece with new strikes or mark as used if no strikes left
      const updatedPiece = newStrikesRemaining <= 0
        ? { ...selectedPiece, specialUsed: true }
        : selectedPiece

      setPiece(selected.region, selected.index, updatedPiece)
      setNovaQueenTargetIndex(null)
      setSelected(null)
      toggleTurn()
      return
    }
  }

  const renderBoard = (rows, cols, region, className) => {
    const rowArray = Array.from({ length: rows })
    const colArray = Array.from({ length: cols })
    const validMoves = getValidMovesForHighlight()
    const activeOniColors = new Set(centerPieces.filter((p) => p?.pctype === 'oni').map((p) => p.color))
    const currentlySelectedPiece = selected ? getPiece(selected.region, selected.index) : null
    const novaQueenAreaIndexes = selected
      && currentlySelectedPiece?.pctype === 'novaQueen'
      && (novaQueenStrikesLeft[currentlySelectedPiece.id] ?? 2) === 2
      && novaQueenTargetIndex !== null
      ? getNovaQueenAreaIndexes(novaQueenTargetIndex)
      : []

    const tileMarksByIndex = {}
    const addTileMark = (index, mark, asset, alt, opacity = 1) => {
      if (!tileMarksByIndex[index]) tileMarksByIndex[index] = []
      tileMarksByIndex[index].push({
        asset,
        alt,
        opacity,
        order: typeof mark === 'object' ? mark.order ?? 0 : 0,
      })
    }

    Object.entries(soulTiles).forEach(([index, mark]) => {
      const color = getTileMarkColor(mark)
      addTileMark(Number(index), mark, color === 'white' ? lightSoul : darkSoul, 'Soul mark')
    })
    Object.entries(oniLogos).forEach(([index, mark]) => {
      const color = getTileMarkColor(mark)
      if (!activeOniColors.has(color)) return
      addTileMark(Number(index), mark, color === 'white' ? lightOniLogo : darkOniLogo, 'Oni mark', 0.7)
    })
    Object.values(valkyrieMarks).forEach((mark) => {
      addTileMark(mark.index, mark, mark.color === 'white' ? lightValkLogo : darkValkLogo, 'Valkyrie mark', 0.7)
    })
    Object.values(tileMarksByIndex).forEach((marks) => {
      marks.sort((left, right) => left.order - right.order)
    })

    const getPieceImage = (piece) => {
      if (!piece) return null
      if (piece.pctype === 'wendigo') return null
      if (piece.pctype === 'gunslinger' && piece.ammo === 0) {
        return emptyGunslingerImages[piece.color]
      }
      if (piece.pctype === 'berserker' && piece.isDizzy) {
        return piece.color === 'white' ? lightDizzyBerserker : darkDizzyBerserker
      }
      return piece.image
    }


    return (
      <div className={`chessboard ${className}`}>
        {rowArray.map((_, rowIndex) => (
          <div key={rowIndex} className="board-row">
            {colArray.map((_, colIndex) => {
              const index = rowIndex * cols + colIndex
              const isDark = (rowIndex + colIndex) % 2 === 1
              const piece = getPiece(region, index)
              const isSelected = selected?.region === region && selected?.index === index
              const isSelectedHandPiece = isSelected && region !== 'center'
              const isHighlightedMove = selected && validMoves.includes(index) && region === 'center'
              const tileMarks = region === 'center' ? tileMarksByIndex[index] ?? [] : []
              const markQuadrants = tileMarks.length === 2
                ? [0, 3]
                : tileMarks.length === 3
                  ? [0, 1, 3]
                  : [0, 1, 2, 3]
              const bomberTargets = selected && currentlySelectedPiece?.pctype === 'bomber' && selected.region === 'center'
                ? getBomberTargetIndexes(selected.index)
                : null
              const isBomberAdjacentTarget = Boolean(
                specialMode
                && region === 'center'
                && bomberTargets?.adjacent.includes(index),
              )
              const isBomberDiagonalTarget = Boolean(
                specialMode
                && region === 'center'
                && bomberTargets?.diagonal.includes(index),
              )
              const isSpecialTarget = selected?.region === 'center' && specialMode
                && (currentlySelectedPiece?.pctype === 'bomber'
                  ? isBomberAdjacentTarget
                  : currentlySelectedPiece?.pctype === 'novaQueen'
                    ? novaQueenAreaIndexes.includes(index)
                    : isHighlightedMove)
                && !isBomberDiagonalTarget
              const isBerserkerEndpointTarget = Boolean(
                specialMode
                && currentlySelectedPiece?.pctype === 'berserker'
                && selected?.region === 'center'
                && region === 'center'
                && getBerserkerEndpointIndexes(selected.index).includes(index),
              )
              const isValidMove = !specialMode && isHighlightedMove
              const isSheriffJailedTarget = Boolean(
                currentlySelectedPiece?.pctype === 'sheriff'
                && piece?.lockedBySheriffId != null
                && (piece.lockedBySheriffId === currentlySelectedPiece.id
                  || (currentlySelectedPiece.shapeshiftForm?.targetPieceId != null
                    && piece.lockedBySheriffId === currentlySelectedPiece.shapeshiftForm.targetPieceId)),
              )
              const isJailingSheriffTarget = Boolean(
                currentlySelectedPiece?.isLocked
                && piece?.pctype === 'sheriff'
                && piece?.id === currentlySelectedPiece.lockedBySheriffId,
              )
              const linkedHighlightIndexes = selected && selected.region === 'center'
                ? getCupidLinkedHighlightIndexes(currentlySelectedPiece, selected.index)
                : []
              const isCupidLinkedHighlight = selected && region === 'center' && linkedHighlightIndexes.includes(index)
              const isCupidTeamLinkHighlight = Boolean(
                specialMode
                && piece?.pctype === 'cupid'
                && piece.id === currentlySelectedPiece?.id
                && !isInspectingEnemyPiece
                && piece.color === currentTurn
                && getCupidLinkedIds(piece.id).some((linkedId) => (
                  centerPieces.some((linkedPiece) => (
                    linkedPiece?.id === linkedId && linkedPiece.color === piece.color
                  ))
                )),
              )
              const isCupidSelectionTarget = Boolean(
                specialMode
                && currentlySelectedPiece?.pctype === 'cupid'
                && region === 'center'
                && piece?.color !== currentlySelectedPiece?.color
                && cupidSelections.includes(index),
              )
              const isPlutoServantHighlight = Boolean(
                specialMode
                && currentlySelectedPiece?.pctype === 'pluto'
                && piece?.pctype === 'servant'
                && (piece?.ownerPlutoId === currentlySelectedPiece?.id
                  || piece?.ownerPlutoId === currentlySelectedPiece?.shapeshiftForm?.targetPieceId),
              )
              const isValkMarkHighlight = Boolean(
                selected
                && currentlySelectedPiece?.pctype === 'valkyrie'
                && region === 'center'
                && valkyrieMarks[currentlySelectedPiece?.id]?.index === index,
              )

              return (
                <button
                  key={index}
                  mvtype="button"
                  className={`board-cell ${isDark ? 'dark' : 'light'} ${isSelected ? 'selected' : ''} 
                            ${isSelectedHandPiece ? 'selected-hand-piece' : ''}
                            ${isValidMove ? 'valid-move' : ''} ${isSpecialTarget ? 'special-target' : ''}
                            ${piece?.shapeshiftForm ? 'shapeshifted-cell' : ''}
                            ${isBomberDiagonalTarget ? 'special-target-diagonal' : ''}
                            ${isBerserkerEndpointTarget ? 'berserker-endpoint-target' : ''}                            
                            ${isJailingSheriffTarget ? 'special-target' : ''}
                            ${isSheriffJailedTarget ? 'special-outline' : ''}
                            ${isPlutoServantHighlight ? 'special-outline' : ''}
                            ${specialMode && isSelected ? 'special-source' : ''}
                            ${isCupidLinkedHighlight ? 'cupid-linked' : ''}
                            ${isCupidTeamLinkHighlight ? 'cupid-team-link' : ''}
                            ${isCupidSelectionTarget ? 'cupid-selection-target' : ''}
                            ${isValkMarkHighlight ? 'valk-mark-highlight' : ''}`}
                  onClick={() => handleCellClick(region, index)}
                >
                  {tileMarks.map((mark, markIndex) => (
                    <img
                      key={`${mark.alt}-${mark.order}-${markIndex}`}
                      src={mark.asset}
                      alt={mark.alt}
                      className={tileMarks.length === 1
                        ? 'valk-mark-underlay'
                        : `tile-mark-quadrant tile-mark-quadrant-${markQuadrants[markIndex]}`}
                      style={{ opacity: mark.opacity }}
                    />
                  ))}
                  {piece ? (
                    <>
                      {piece.pctype === 'wendigo' ? (
                        <img
                          src={piece.color === 'white' ? lightWendigo : darkWendigo}
                          alt={`${piece.color} wendigo`}
                          className="wendigo-piece"
                        />
                      ) : (
                        <img
                          src={getPieceImage(piece)}
                          alt={piece.shapeshiftForm
                            ? `${piece.color} dragon shapeshifted as ${piece.shapeshiftForm.targetName}`
                            : `${piece.color} ${piece.mvtype}`}
                          className={`piece ${piece.color} ${piece.shapeshiftForm ? 'shapeshifted-piece' : ''}`}
                        />
                      )}
                      {piece.pctype === 'sheriff' && piece.hasDeputyBadge ? <img src={deputyBadge} alt="Deputy badge" className="lock-overlay" /> : null}
                      {piece.isLocked ? <img src={jailCell} alt="Jailed" className="lock-overlay" /> : null}
                    </>
                  ) : null}
                  {region === 'center' && airstrikeDisplayTiles.includes(index) ? <img src={airstrikeTeam === 'white' ? lightExplosion : darkExplosion} alt="Airstrike" className="lock-overlay" /> : null}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    )
  }

  useEffect(() => {
    if (gameOver) return

    const status = evaluateGameStatus()
    if (status.over) {
      setGameOver(true)
      setGameOverMessage(status.message)
    }
  }, [topPieces, bottomPieces, centerPieces, currentTurn, gameOver])

  // Send full game state to opponent after each of our turns
  useEffect(() => {
    if (!isMultiplayer || !wsRef?.current || turnCount === 0) return
    const justPlayedColor = currentTurn === 'white' ? 'black' : 'white'
    if (justPlayedColor !== playerColor) return
    const ws = wsRef.current
    if (ws.readyState !== 1) return
    ws.send(JSON.stringify({
      type: 'GAME_STATE',
      state: {
        topPieces, bottomPieces, centerPieces,
        currentTurn, gameOver, gameOverMessage,
        cupidLinks, cupidSelectionPairs,
        fallenPiecesByColor, angelReviveAttemptsByColor,
        novaQueenStrikesLeft, plutoDeploymentsByColor,
        totalDeathCount, dizzyBerserkerTurns,
        valkyrieMarks, soulTiles, oniLogos, oniBlockedMarks,
        scientistCooldowns,
        scientistTeamTurns,
        sheriffCooldowns, cupidCooldowns,
        westernGoldByColor,
        minerMiningTurnById,
        turnCount, airstrikeDisplayTiles, airstrikeTeam,
        nextPieceId: nextPieceId.current,
      },
    }))
  }, [turnCount]) // eslint-disable-line react-hooks/exhaustive-deps

  // Receive opponent's state and apply it
  useEffect(() => {
    if (!isMultiplayer || !wsRef?.current) return
    const ws = wsRef.current
    const handleMessage = (event) => {
      let data
      try { data = JSON.parse(event.data) } catch { return }
      if (data.type === 'GAME_STATE') {
        const s = data.state
        setTopPieces(s.topPieces)
        setBottomPieces(s.bottomPieces)
        setCenterPieces(s.centerPieces)
        setCurrentTurn(s.currentTurn)
        setGameOver(s.gameOver)
        setGameOverMessage(s.gameOverMessage)
        setCupidLinks(s.cupidLinks ?? {})
        setCupidSelectionPairs(s.cupidSelectionPairs ?? {})
        setFallenPiecesByColor({
          white: s.fallenPiecesByColor?.white ?? [],
          black: s.fallenPiecesByColor?.black ?? [],
        })
        setAngelReviveAttemptsByColor(s.angelReviveAttemptsByColor ?? {
          white: s.angelAbilityUsedByColor?.white ? 1 : 0,
          black: s.angelAbilityUsedByColor?.black ? 1 : 0,
        })
        setNovaQueenStrikesLeft(s.novaQueenStrikesLeft ?? {})
        setPlutoDeploymentsByColor(s.plutoDeploymentsByColor)
        setTotalDeathCount(s.totalDeathCount)
        setDizzyBerserkerTurns(s.dizzyBerserkerTurns ?? {})
        setValkyrieMarks(s.valkyrieMarks ?? {})
        setSoulTiles(s.soulTiles ?? {})
        setOniLogos(s.oniLogos ?? {})
        setOniBlockedMarks(s.oniBlockedMarks ?? {})
        setScientistCooldowns(s.scientistCooldowns ?? {})
        setScientistTeamTurns(s.scientistTeamTurns ?? { white: 0, black: 0 })
        setSheriffCooldowns(s.sheriffCooldowns ?? {})
        setCupidCooldowns(s.cupidCooldowns ?? {})
        setWesternGoldByColor(s.westernGoldByColor ?? { white: 0, black: 0 })
        setMinerMiningTurnById(s.minerMiningTurnById ?? {})
        setTurnCount(s.turnCount)
        nextPieceId.current = s.nextPieceId
        if (s.airstrikeDisplayTiles?.length > 0) {
          setAirstrikeDisplayTiles(s.airstrikeDisplayTiles)
          setAirstrikeTeam(s.airstrikeTeam)
          setTimeout(() => {
            setAirstrikeDisplayTiles([])
            setAirstrikeTeam(null)
          }, 1000)
        }
      } else if (data.type === 'OPPONENT_DISCONNECTED') {
        setGameOver(true)
        setGameOverMessage('Opponent disconnected.')
      }
    }
    ws.addEventListener('message', handleMessage)
    return () => ws.removeEventListener('message', handleMessage)
  }, [isMultiplayer]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (gameOver) return
    if (isMultiplayer) return
    if (remainingTime <= 0) return

    const interval = setInterval(() => {
      setRemainingTime((prev) => {
        const nextTime = Math.max(prev - 0.05, 0)
        if (nextTime === 0) {
          clearInterval(interval)
        }
        return nextTime
      })
    }, 50)

    return () => clearInterval(interval)
  }, [currentTurn, gameOver, isMultiplayer])

  useEffect(() => {
    if (gameOver || remainingTime > 0) return

    const newStrikes = { ...strikes, [currentTurn]: strikes[currentTurn] + 1 }
    setStrikes(newStrikes)

    if (newStrikes[currentTurn] >= 2) {
      const winner = currentTurn === 'white' ? 'Black' : 'White'
      setGameOver(true)
      setGameOverMessage(`${winner} wins — ${currentTurn} has exceeded the time limit twice.`)
      return
    }

    switchTurn()
  }, [remainingTime, currentTurn, gameOver, strikes])

  const isBotMovingRef = useRef(false)
  const pendingBotMoveRef = useRef(null)

  // Handle bot move execution when selected changes (bot just selected a piece)
  useEffect(() => {
    if (!isBotMovingRef.current || !selected) return
    if (pendingBotMoveRef.current === null) return

    const { targetIndex } = pendingBotMoveRef.current

    // Schedule move on next frame to ensure selected state is applied
    requestAnimationFrame(() => {
      moveSelectedPieceTo('center', targetIndex)
      isBotMovingRef.current = false
      pendingBotMoveRef.current = null
    })
  }, [selected])

  // Bot AI: Make a move when it's the bot's turn
  useEffect(() => {
    if (!isBotGame || gameOver || currentTurn !== botColor) return
    if (isMultiplayer) return

    // Delay bot move slightly for better UX
    const delay = setTimeout(() => {
      const botSidePieces = bottomPieces
      const botColorLocal = 'black'

      // Get the move from the bot AI
      const move = bot.selectMove(
        {
          centerPieces,
          topPieces,
          bottomPieces,
          currentTurn,
        },
        botColorLocal,
        getValidMoves,
        centerPieces,
        botSidePieces
      )

      if (!move) {
        // No moves available, switch turn
        switchTurn()
        return
      }

      // Validate the move before executing
      const sourceRegion = move.region === 'side' ? 'bottom' : move.region
      const piece = getPiece(sourceRegion, move.fromIndex)

      if (!piece || piece.isLocked || piece.color !== botColorLocal) {
        switchTurn()
        return
      }

      const cols = sourceRegion === 'center' ? CENTER_SIZE : BOARD_SIDE_WIDTH
      const validMoves = getValidMoves(piece, sourceRegion, move.fromIndex, cols)

      if (!validMoves.includes(move.toIndex)) {
        switchTurn()
        return
      }

      // Store the target move and mark that bot is moving
      pendingBotMoveRef.current = { targetIndex: move.toIndex }
      isBotMovingRef.current = true

      // Select the piece (this will trigger the effect above when state updates)
      setSelected({ region: sourceRegion, index: move.fromIndex })
    }, 500)

    return () => clearTimeout(delay)
  }, [currentTurn, gameOver, isBotGame, centerPieces, topPieces, bottomPieces])


  const whiteMaterial = getTeamMaterial('white')
  const blackMaterial = getTeamMaterial('black')
  const materialDiff = whiteMaterial - blackMaterial

  return (
    <main className={`app-shell turn-${currentTurn}`}>
      {gameOver ? <div className="game-over-banner">{gameOverMessage}</div> : null}
      <section className="board-card">
        <div className="board-layout">
          <div className="side-board top-board">
            {getPlayerHeader('white', 'White', whiteMaterial, materialDiff)}
            {renderBoard(BOARD_SIDE_HEIGHT, BOARD_SIDE_WIDTH, 'top', 'side-board-grid')}
          </div>

          <div className="center-board">
            {renderBoard(CENTER_SIZE, CENTER_SIZE, 'center', 'main-board-grid-gameplay')}
            {mineReward && (
              <div className="mine-reward-popup" role="status" aria-live="polite">
                <span>+{mineReward.goldEarned}</span>
                <img src={goldOre} alt="Gold ore" />
              </div>
            )}
            <div
              className={`special-action-controls ${actionControlsVisible ? 'special-action-visible' : 'special-action-hidden'}`}
              aria-hidden={!actionControlsVisible}
            >
              {specialActionVisible && <button
                type="button"
                className={`special-action-button ${isShapeshiftedDragon(selectedPiece) ? 'shift-back-button' : ''}`}
                disabled={isShapeshiftedDragon(selectedPiece)
                  ? !shiftBackEnabled
                  : !specialActionEnabled || isValkyrieReturnBlocked || (isMultiplayer && currentTurn !== playerColor)}
                tabIndex={specialActionVisible ? 0 : -1}
                onClick={isShapeshiftedDragon(selectedPiece) ? handleDragonShiftBack : handleSpecialAction}
              >
                {isShapeshiftedDragon(selectedPiece) ? 'Shift Back' : specialActionLabel}
              </button>}
              {transformActionVisible && (
                <button
                  type="button"
                  className={`special-action-button transform-action-button ${isWendigoTransforming ? 'is-transforming' : ''}`}
                  disabled={isWendigoTransforming || (isMultiplayer && currentTurn !== playerColor)}
                  onClick={handleTransformToWendigo}
                >
                  <span className="transform-button-label">Transform</span>
                </button>
              )}
              {isShapeshiftedDragon(selectedPiece) && (
                <button
                  type="button"
                  className="special-action-button shapeshift-ability-button"
                  disabled={!specialActionEnabled || isValkyrieReturnBlocked || (isMultiplayer && currentTurn !== playerColor)}
                  tabIndex={specialActionVisible ? 0 : -1}
                  onClick={handleShapeshiftAbilityAction}
                >
                  {specialActionLabel === 'Special' ? 'No Special Ability' : specialActionLabel}
                </button>
              )}
            </div>
            <div className="center-status-bar">
              <span className="turn-label">{currentTurn === 'white' ? 'White turn' : 'Black turn'}</span>
              {!isMultiplayer && (
                <div className="turn-timer">
                  <span className="timer-label">{Math.ceil(remainingTime)}s</span>
                  <div className="timer-bar-wrapper">
                    <div
                      className={`timer-bar ${remainingTime <= 10 ? 'timer-critical' : ''}`}
                      style={{ width: `${(remainingTime / 35) * 100}%` }}
                    />
                  </div>
                </div>
              )}
              {isMultiplayer && (
                <>
                  <span>
                    {currentTurn === playerColor
                      ? <span className="multiplayer-turn-indicator your-turn">Your turn</span>
                      : <span className="multiplayer-turn-indicator">Opponent's turn</span>}
                  </span>
                  <span>You are {playerColor === 'white' ? 'Light' : 'Dark'}</span>
                  {onLeaveGame && (
                    <button className="multiplayer-leave-btn" onClick={onLeaveGame}>Leave Game</button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="side-board bottom-board">
            {getPlayerHeader('black', 'Black', blackMaterial, -materialDiff)}
            {renderBoard(BOARD_SIDE_HEIGHT, BOARD_SIDE_WIDTH, 'bottom', 'side-board-grid')}
          </div>
        </div>
      </section>

    </main>
  )
}



export default GamePlay;